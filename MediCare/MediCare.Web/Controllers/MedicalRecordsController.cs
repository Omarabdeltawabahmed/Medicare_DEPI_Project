using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using MediCare.Data.Context;
using MediCare.Data.Models;
using MediCare.Data.UnitOfWork;
using MediCare.Services.Interfaces;
using MediCare.Web.Filters;

namespace MediCare.Web.Controllers;

[ApiController]
[Route("api/medical-records")]
public class MedicalRecordsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IFileService _fileService;
    private readonly ApplicationDbContext _context;

    public MedicalRecordsController(
        IUnitOfWork unitOfWork,
        IFileService fileService,
        ApplicationDbContext context)
    {
        _unitOfWork = unitOfWork;
        _fileService = fileService;
        _context = context;
    }

    [HttpPost("upload-attachment")]
    [Authorize(Roles = "Doctor,Admin")]
    [ServiceFilter(typeof(CheckDoctorApprovalFilter))]
    public async Task<IActionResult> UploadAttachment(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "No file uploaded or file is empty." });
        }

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".pdf" };
        var fileExtension = Path.GetExtension(file.FileName).ToLower();

        if (!allowedExtensions.Contains(fileExtension))
        {
            return BadRequest(new { message = "Invalid file type. Only JPG, PNG, and PDF files are allowed." });
        }

        var filePath = await _fileService.SaveFileAsync(file);

        return Ok(new { path = filePath });
    }

    [HttpPost]
    [Authorize(Roles = "Doctor,Admin")]
    [ServiceFilter(typeof(CheckDoctorApprovalFilter))]
    public async Task<IActionResult> Create([FromBody] MedicalRecord model)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        await _unitOfWork.MedicalRecords.AddAsync(model);
        await _unitOfWork.SaveAsync();

        return Ok(new { message = "Medical record created successfully.", data = model });
    }

    [HttpGet("patient/{patientId}")]
    [HttpGet("my")]
    [HttpGet("/api/patient/medical-records")]
    [Authorize(Roles = "Patient,Doctor,Admin")]
    public async Task<IActionResult> GetByPatientId(string? patientId = null)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var isAdmin = User.IsInRole("Admin");

        var appts = await _context.Appointments
            .Include(a => a.Doctor)
                .ThenInclude(d => d.User)
            .ToDictionaryAsync(a => a.Id, a => new
            {
                Date = a.AppointmentDate.ToString("yyyy-MM-dd"),
                Doctor = a.Doctor != null && a.Doctor.User != null ? a.Doctor.User.FullName : "Doctor"
            });

        var patients = await _context.Users
            .ToDictionaryAsync(u => u.Id, u => u.FullName ?? "Patient");

        var query = _context.MedicalRecords.AsQueryable();

        if (!isAdmin)
        {
            var targetId = string.IsNullOrEmpty(patientId) || patientId == "my" ? currentUserId : patientId;
            query = query.Where(r => r.PatientId == targetId);
        }
        else if (!string.IsNullOrEmpty(patientId) && patientId != "my" && patientId != "all" && patientId != currentUserId)
        {
            query = query.Where(r => r.PatientId == patientId);
        }

        var records = await query.OrderByDescending(r => r.Id).ToListAsync();

        var result = records.Select(r => new
        {
            r.Id,
            r.AppointmentId,
            r.PatientId,
            PatientName = patients.TryGetValue(r.PatientId, out var pName) ? pName : "Patient",
            r.Diagnosis,
            r.Symptoms,
            r.TreatmentNotes,
            r.AttachmentsPath,
            VisitDate = appts.TryGetValue(r.AppointmentId, out var aInfo) ? aInfo.Date : "",
            DoctorName = appts.TryGetValue(r.AppointmentId, out var aInfo2) ? aInfo2.Doctor : "Doctor"
        });

        return Ok(result);
    }
}
