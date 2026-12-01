using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using MediCare.Data.Context;
using MediCare.Data.Models;
using MediCare.Data.UnitOfWork;
using MediCare.Services.DTOs;
using MediCare.Services.Interfaces;
using MediCare.Web.Filters;
using MediCare.Web.Hubs;

namespace MediCare.Web.Controllers;

[ApiController]
[Route("api/prescriptions")]
public class PrescriptionsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IHubContext<NotificationHub> _hubContext;
    private readonly IEmailNotificationService _emailService;
    private readonly ApplicationDbContext _context;

    public PrescriptionsController(
        IUnitOfWork unitOfWork,
        IHubContext<NotificationHub> hubContext,
        IEmailNotificationService emailService,
        ApplicationDbContext context)
    {
        _unitOfWork = unitOfWork;
        _hubContext = hubContext;
        _emailService = emailService;
        _context = context;
    }

    [HttpPost("create")]
    [Authorize(Roles = "Doctor,Admin")]
    [ServiceFilter(typeof(CheckDoctorApprovalFilter))]
    public async Task<IActionResult> Create([FromBody] CreatePrescriptionDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var appointment = await _context.Appointments
            .Include(a => a.Patient)
            .Include(a => a.Doctor)
                .ThenInclude(d => d.User)
            .FirstOrDefaultAsync(a => a.Id == dto.AppointmentId);

        var doctorId = appointment?.DoctorId ?? (dto.DoctorId.HasValue && dto.DoctorId.Value > 0 ? dto.DoctorId.Value : 0);
        if (doctorId <= 0)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var doctorProfile = await _context.DoctorProfiles.FirstOrDefaultAsync(d => d.UserId == userId);
            doctorId = doctorProfile?.Id ?? 1;
        }

        var patientId = appointment?.PatientId;
        if (string.IsNullOrEmpty(patientId))
        {
            patientId = !string.IsNullOrEmpty(dto.PatientId) ? dto.PatientId : "P-101";
        }

        var patientEmail = appointment?.Patient?.Email;
        var patientName = appointment?.Patient?.FullName;
        if (string.IsNullOrEmpty(patientEmail) || string.IsNullOrEmpty(patientName))
        {
            var patientUser = await _context.Users.FirstOrDefaultAsync(u => u.Id == patientId);
            if (patientUser != null)
            {
                patientEmail ??= patientUser.Email;
                patientName ??= patientUser.FullName;
            }
        }
        patientName ??= "Patient";

        var prescription = new Prescription
        {
            AppointmentId = dto.AppointmentId,
            Diagnosis = dto.Diagnosis,
            FollowUpDate = dto.FollowUpDate,
            CreatedAt = DateTime.UtcNow,
            DoctorId = doctorId,
            PatientId = patientId,
            Items = dto.Medicines.Select(m => new PrescriptionItem
            {
                MedicineName = m.Name,
                Dosage = m.Dosage,
                Frequency = m.Frequency,
                Duration = m.Duration,
                Instructions = m.Instructions ?? string.Empty
            }).ToList()
        };

        await _unitOfWork.Prescriptions.AddAsync(prescription);
        await _unitOfWork.SaveAsync();

        // 1. SignalR Real-Time Notification
        await _hubContext.Clients.Group($"Patient_{prescription.PatientId}").SendAsync("PrescriptionReady", new
        {
            prescriptionId = prescription.Id,
            diagnosis = prescription.Diagnosis,
            message = "Your medical prescription has been issued by your doctor.",
            createdAt = prescription.CreatedAt
        });

        // 2. External Email Notification
        if (!string.IsNullOrEmpty(patientEmail))
        {
            await _emailService.SendPrescriptionReadyAsync(patientEmail, patientName, prescription.Id, prescription.Diagnosis);
        }

        return Ok(new
        {
            message = "Prescription created successfully.",
            prescriptionId = prescription.Id
        });
    }

    [HttpGet("patient/{patientId}")]
    [HttpGet("my")]
    [HttpGet("/api/patient/prescriptions")]
    [Authorize(Roles = "Patient,Doctor,Admin")]
    public async Task<IActionResult> GetByPatient(string? patientId = null)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        if (string.IsNullOrEmpty(currentUserId))
        {
            return Unauthorized();
        }

        var doctors = await _context.DoctorProfiles
            .Include(d => d.User)
            .ToDictionaryAsync(d => d.Id, d => new
            {
                Name = d.User != null ? d.User.FullName : "Doctor",
                Specialty = d.Specialization ?? "General Practice"
            });

        var patients = await _context.Users
            .ToDictionaryAsync(u => u.Id, u => new
            {
                Name = u.FullName ?? u.UserName ?? "Patient",
                Email = u.Email ?? ""
            });

        var query = _context.Prescriptions
            .Include(p => p.Items)
            .AsQueryable();

        if (!isAdmin)
        {
            var targetId = string.IsNullOrEmpty(patientId) || patientId == "my" ? currentUserId : patientId;
            query = query.Where(p => p.PatientId == targetId);
        }
        else if (!string.IsNullOrEmpty(patientId) && patientId != "my" && patientId != "all" && patientId != currentUserId)
        {
            query = query.Where(p => p.PatientId == patientId);
        }

        var prescriptions = await query
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        var result = prescriptions.Select(p => new
        {
            p.Id,
            p.AppointmentId,
            p.Diagnosis,
            p.FollowUpDate,
            p.CreatedAt,
            p.DoctorId,
            DoctorName = doctors.TryGetValue(p.DoctorId, out var doc) ? doc.Name : "Doctor",
            DoctorSpecialty = doctors.TryGetValue(p.DoctorId, out var doc2) ? doc2.Specialty : "General Practice",
            p.PatientId,
            PatientName = patients.TryGetValue(p.PatientId, out var pat) ? pat.Name : "Patient",
            PatientEmail = patients.TryGetValue(p.PatientId, out var pat2) ? pat2.Email : "",
            Items = p.Items.Select(i => new
            {
                i.Id,
                i.MedicineName,
                i.Dosage,
                i.Frequency,
                i.Duration,
                i.Instructions
            }).ToList()
        });

        return Ok(result);
    }

    [HttpGet("{prescriptionId:int}")]
    [Authorize(Roles = "Patient,Doctor,Admin")]
    public async Task<IActionResult> GetById(int prescriptionId)
    {
        var p = await _context.Prescriptions
            .Include(p => p.Items)
            .FirstOrDefaultAsync(p => p.Id == prescriptionId);

        if (p == null) return NotFound(new { message = "Prescription not found." });

        var doctor = await _context.DoctorProfiles
            .Include(d => d.User)
            .FirstOrDefaultAsync(d => d.Id == p.DoctorId);

        var patient = await _context.Users.FirstOrDefaultAsync(u => u.Id == p.PatientId);

        return Ok(new
        {
            p.Id,
            p.AppointmentId,
            p.Diagnosis,
            p.FollowUpDate,
            p.CreatedAt,
            p.DoctorId,
            DoctorName = doctor?.User?.FullName ?? "Doctor",
            DoctorSpecialty = doctor?.Specialization ?? "General Practice",
            p.PatientId,
            PatientName = patient?.FullName ?? "Patient",
            PatientEmail = patient?.Email ?? "",
            Items = p.Items.Select(i => new
            {
                i.Id,
                i.MedicineName,
                i.Dosage,
                i.Frequency,
                i.Duration,
                i.Instructions
            }).ToList()
        });
    }

    [HttpGet("{prescriptionId:int}/print-data")]
    [Authorize(Roles = "Patient,Doctor,Admin")]
    public async Task<IActionResult> GetPrintData(int prescriptionId)
    {
        var prescription = await _unitOfWork.Prescriptions.GetByIdAsync(prescriptionId);
        if (prescription == null)
        {
            return NotFound(new { message = "Prescription not found." });
        }

        var items = await _unitOfWork.PrescriptionItems.FindAsync(i => i.PrescriptionId == prescriptionId);

        var doctorProfile = await _context.DoctorProfiles
            .Include(d => d.User)
            .FirstOrDefaultAsync(d => d.Id == prescription.DoctorId);

        var doctorName = doctorProfile?.User?.FullName ?? "Dr. Specialist";
        var doctorSpecialty = doctorProfile?.Specialization ?? "General Practice";

        var patientUser = await _context.Users.FirstOrDefaultAsync(u => u.Id == prescription.PatientId);
        var patientName = patientUser?.FullName ?? "Patient";

        var printData = new
        {
            PrescriptionId = prescription.Id,
            AppointmentId = prescription.AppointmentId,
            Diagnosis = prescription.Diagnosis,
            FollowUpDate = prescription.FollowUpDate?.ToString("yyyy-MM-dd"),
            Date = prescription.CreatedAt.ToString("yyyy-MM-dd hh:mm tt"),
            ClinicName = "MediCare Clinic",
            DoctorName = doctorName,
            Specialty = doctorSpecialty,
            PatientName = patientName,
            Medicines = items.Select(i => new
            {
                Name = i.MedicineName,
                Dosage = i.Dosage,
                Frequency = i.Frequency,
                Duration = i.Duration,
                Instructions = i.Instructions
            })
        };

        return Ok(printData);
    }
}
