using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using MediCare.Data.Context;
using MediCare.Data.Models;
using MediCare.Services.DTOs.Settings;

namespace MediCare.Web.Controllers;

[ApiController]
[Route("api/admin")]
public class AdminController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public AdminController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    // GET: api/admin/patients
    [Authorize(Roles = "Admin")]
    [HttpGet("patients")]
    public async Task<IActionResult> GetPatients()
    {
        // Identify doctor user IDs to exclude doctors from patients list
        var doctorUserIds = await _context.DoctorProfiles
            .Select(d => d.UserId)
            .ToListAsync();

        var users = await _context.Users
            .Where(u => !doctorUserIds.Contains(u.Id))
            .OrderByDescending(u => u.Id)
            .ToListAsync();

        var now = DateTime.UtcNow;
        var startOfMonth = new DateOnly(now.Year, now.Month, 1);

        // Appointment counts for this month and total
        var apptCountsMonth = await _context.Appointments
            .Where(a => a.AppointmentDate >= startOfMonth)
            .GroupBy(a => a.PatientId)
            .Select(g => new { PatientId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.PatientId, x => x.Count);

        var totalApptCounts = await _context.Appointments
            .GroupBy(a => a.PatientId)
            .Select(g => new { PatientId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.PatientId, x => x.Count);

        var result = new List<object>();

        foreach (var u in users)
        {
            var roles = await _userManager.GetRolesAsync(u);
            if (roles.Contains("Admin") && !roles.Contains("Patient"))
                continue;

            int thisMonthCount = apptCountsMonth.TryGetValue(u.Id, out var mc) ? mc : 0;
            int totalCount = totalApptCounts.TryGetValue(u.Id, out var tc) ? tc : 0;

            bool isDisabled = u.LockoutEnd.HasValue && u.LockoutEnd.Value > DateTimeOffset.UtcNow;

            result.Add(new
            {
                id = u.Id,
                userId = u.Id,
                name = string.IsNullOrWhiteSpace(u.FullName) ? (u.UserName ?? "Patient") : u.FullName,
                fullName = u.FullName,
                email = u.Email ?? string.Empty,
                phoneNumber = u.PhoneNumber ?? string.Empty,
                appointmentCount = totalCount,
                appointmentCountThisMonth = thisMonthCount,
                n = thisMonthCount > 0 ? thisMonthCount : totalCount,
                status = isDisabled ? "disabled" : "active",
                isDisabled = isDisabled
            });
        }

        return Ok(result);
    }

    // PUT: api/admin/patients/{id}/toggle-status
    [Authorize(Roles = "Admin")]
    [HttpPut("patients/{id}/toggle-status")]
    [HttpPut("patients/{id}/status")]
    public async Task<IActionResult> TogglePatientStatus(string id)
    {
        var user = await _userManager.FindByIdAsync(id) ?? await _userManager.FindByEmailAsync(id);
        if (user == null)
        {
            return NotFound(new { message = "Patient account not found." });
        }

        bool isCurrentlyDisabled = user.LockoutEnd.HasValue && user.LockoutEnd.Value > DateTimeOffset.UtcNow;
        if (isCurrentlyDisabled)
        {
            await _userManager.SetLockoutEndDateAsync(user, null);
        }
        else
        {
            await _userManager.SetLockoutEndDateAsync(user, DateTimeOffset.UtcNow.AddYears(100));
        }

        bool newStatusDisabled = !isCurrentlyDisabled;
        return Ok(new
        {
            message = newStatusDisabled ? "Patient account disabled." : "Patient account activated.",
            userId = user.Id,
            status = newStatusDisabled ? "disabled" : "active",
            isDisabled = newStatusDisabled
        });
    }

    // PUT: api/admin/patients/{id}/disable
    [Authorize(Roles = "Admin")]
    [HttpPut("patients/{id}/disable")]
    public async Task<IActionResult> DisablePatient(string id)
    {
        var user = await _userManager.FindByIdAsync(id) ?? await _userManager.FindByEmailAsync(id);
        if (user == null) return NotFound(new { message = "Patient not found." });

        await _userManager.SetLockoutEndDateAsync(user, DateTimeOffset.UtcNow.AddYears(100));
        return Ok(new { message = "Patient disabled.", status = "disabled", isDisabled = true });
    }

    // PUT: api/admin/patients/{id}/enable
    [Authorize(Roles = "Admin")]
    [HttpPut("patients/{id}/enable")]
    public async Task<IActionResult> EnablePatient(string id)
    {
        var user = await _userManager.FindByIdAsync(id) ?? await _userManager.FindByEmailAsync(id);
        if (user == null) return NotFound(new { message = "Patient not found." });

        await _userManager.SetLockoutEndDateAsync(user, null);
        return Ok(new { message = "Patient activated.", status = "active", isDisabled = false });
    }

    // GET: api/admin/appointments
    [Authorize(Roles = "Admin")]
    [HttpGet("appointments")]
    public async Task<IActionResult> GetAppointments()
    {
        var appointments = await _context.Appointments
            .Include(a => a.Patient)
            .Include(a => a.Doctor)
                .ThenInclude(d => d.User)
            .OrderByDescending(a => a.AppointmentDate)
            .ThenByDescending(a => a.TimeSlot)
            .Select(a => new
            {
                id = a.Id,
                appointmentId = a.Id,
                bookingReferenceCode = a.BookingReferenceCode,
                patientId = a.PatientId,
                patient = a.Patient != null ? (string.IsNullOrWhiteSpace(a.Patient.FullName) ? a.Patient.UserName : a.Patient.FullName) : "Patient",
                patientName = a.Patient != null ? (string.IsNullOrWhiteSpace(a.Patient.FullName) ? a.Patient.UserName : a.Patient.FullName) : "Patient",
                patientEmail = a.Patient != null ? a.Patient.Email : string.Empty,
                patientPhone = a.Patient != null ? a.Patient.PhoneNumber : string.Empty,
                doctorId = a.DoctorId,
                doctor = a.Doctor != null && a.Doctor.User != null ? a.Doctor.User.FullName : "Dr. " + (a.Doctor != null ? a.Doctor.Specialization : "Doctor"),
                doctorName = a.Doctor != null && a.Doctor.User != null ? a.Doctor.User.FullName : "Dr. " + (a.Doctor != null ? a.Doctor.Specialization : "Doctor"),
                specialty = a.Doctor != null ? a.Doctor.Specialization : string.Empty,
                specialization = a.Doctor != null ? a.Doctor.Specialization : string.Empty,
                date = a.AppointmentDate.ToString("yyyy-MM-dd"),
                appointmentDate = a.AppointmentDate.ToString("yyyy-MM-dd"),
                time = a.TimeSlot.ToString("HH:mm"),
                timeSlot = a.TimeSlot.ToString("HH:mm"),
                status = a.Status == "PendingPayment" ? "Pending" : a.Status,
                rawStatus = a.Status,
                paymentStatus = a.PaymentStatus,
                fee = a.TotalFee,
                totalFee = a.TotalFee,
                deposit = a.DepositAmount,
                depositAmount = a.DepositAmount,
                balance = a.TotalFee - a.DepositAmount > 0 ? (a.TotalFee - a.DepositAmount) : 0,
                remaining = a.TotalFee - a.DepositAmount > 0 ? (a.TotalFee - a.DepositAmount) : 0,
                remainingBalance = a.TotalFee - a.DepositAmount > 0 ? (a.TotalFee - a.DepositAmount) : 0,
                provider = !string.IsNullOrWhiteSpace(a.BookingReferenceCode) && a.PaymentStatus == "Paid" ? "Stripe" : (a.PaymentStatus == "Paid" ? "Card" : "Clinic"),
                paymentProvider = !string.IsNullOrWhiteSpace(a.BookingReferenceCode) && a.PaymentStatus == "Paid" ? "Stripe" : (a.PaymentStatus == "Paid" ? "Card" : "Clinic")
            })
            .ToListAsync();

        return Ok(appointments);
    }

    // PUT: api/admin/appointments/{id}/cancel
    [Authorize(Roles = "Admin")]
    [HttpPut("appointments/{id:int}/cancel")]
    public async Task<IActionResult> CancelAppointment(int id)
    {
        var appt = await _context.Appointments.FindAsync(id);
        if (appt == null) return NotFound(new { message = "Appointment not found." });

        appt.Status = "Cancelled";
        await _context.SaveChangesAsync();
        return Ok(new { message = "Appointment cancelled.", appointmentId = id, status = "Cancelled" });
    }

    private static bool _tableEnsured = false;
    private async Task EnsureSettingsTableAsync()
    {
        if (_tableEnsured) return;
        try
        {
            await _context.Database.ExecuteSqlRawAsync(@"
                IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ClinicSettings')
                BEGIN
                    CREATE TABLE [ClinicSettings] (
                        [Id] INT IDENTITY(1,1) PRIMARY KEY,
                        [ClinicName] NVARCHAR(200) NOT NULL,
                        [Email] NVARCHAR(200) NOT NULL,
                        [Phone] NVARCHAR(50) NOT NULL,
                        [SlotDuration] INT NOT NULL DEFAULT 30,
                        [DepositPercent] DECIMAL(18,2) NOT NULL DEFAULT 25.0,
                        [Currency] NVARCHAR(10) NOT NULL DEFAULT 'EGP',
                        [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE()
                    );
                END
            ");
            _tableEnsured = true;
        }
        catch
        {
            // Table may already exist
        }
    }

    // GET: api/admin/settings
    [Authorize(Roles = "Admin")]
    [HttpGet("settings")]
    public async Task<IActionResult> GetSettings()
    {
        await EnsureSettingsTableAsync();
        var s = await _context.ClinicSettings.FirstOrDefaultAsync();
        if (s == null)
        {
            s = new ClinicSetting
            {
                ClinicName = "MediCare Clinic",
                Email = "info@medicare.example",
                Phone = "+20 100 000 0000",
                SlotDuration = 30,
                DepositPercent = 25m,
                Currency = "EGP",
                UpdatedAt = DateTime.UtcNow
            };
            _context.ClinicSettings.Add(s);
            await _context.SaveChangesAsync();
        }

        return Ok(new
        {
            clinicName = s.ClinicName,
            email = s.Email,
            phone = s.Phone,
            slotDuration = s.SlotDuration,
            depositPercent = s.DepositPercent,
            currency = s.Currency,
            updatedAt = s.UpdatedAt
        });
    }

    // PUT: api/admin/settings
    [Authorize(Roles = "Admin")]
    [HttpPut("settings")]
    public async Task<IActionResult> UpdateSettings([FromBody] ClinicSettingsDto dto)
    {
        await EnsureSettingsTableAsync();
        var s = await _context.ClinicSettings.FirstOrDefaultAsync();
        if (s == null)
        {
            s = new ClinicSetting();
            _context.ClinicSettings.Add(s);
        }

        if (!string.IsNullOrWhiteSpace(dto.ClinicName)) s.ClinicName = dto.ClinicName.Trim();
        if (!string.IsNullOrWhiteSpace(dto.Email)) s.Email = dto.Email.Trim();
        if (!string.IsNullOrWhiteSpace(dto.Phone)) s.Phone = dto.Phone.Trim();
        if (dto.SlotDuration.HasValue && dto.SlotDuration.Value > 0) s.SlotDuration = dto.SlotDuration.Value;
        if (dto.DepositPercent.HasValue && dto.DepositPercent.Value >= 0 && dto.DepositPercent.Value <= 100) s.DepositPercent = dto.DepositPercent.Value;
        if (!string.IsNullOrWhiteSpace(dto.Currency)) s.Currency = dto.Currency.Trim();
        s.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Clinic settings updated successfully.",
            settings = new
            {
                clinicName = s.ClinicName,
                email = s.Email,
                phone = s.Phone,
                slotDuration = s.SlotDuration,
                depositPercent = s.DepositPercent,
                currency = s.Currency,
                updatedAt = s.UpdatedAt
            }
        });
    }

    // DELETE: api/admin/logs
    [Authorize(Roles = "Admin")]
    [HttpDelete("logs")]
    [HttpDelete("error-logs")]
    public async Task<IActionResult> ClearLogs()
    {
        _context.ErrorLogs.RemoveRange(_context.ErrorLogs);
        await _context.SaveChangesAsync();
        return Ok(new { message = "All system error logs cleared successfully." });
    }
}
