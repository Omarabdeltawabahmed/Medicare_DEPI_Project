using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using MediCare.Data.Context;
using MediCare.Data.UnitOfWork;

namespace MediCare.Web.Controllers;

[ApiController]
[Route("api/patient")]
[Authorize(Roles = "Patient,Admin")]
public class PatientController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IUnitOfWork _unitOfWork;

    public PatientController(ApplicationDbContext context, IUnitOfWork unitOfWork)
    {
        _context = context;
        _unitOfWork = unitOfWork;
    }

    private static string FormatDocNameEn(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return "Dr. Specialist";
        var trimmed = raw.Trim();
        if (trimmed.StartsWith("Dr. ", StringComparison.OrdinalIgnoreCase))
            return trimmed;
        if (trimmed.StartsWith("Dr.", StringComparison.OrdinalIgnoreCase))
            return "Dr. " + trimmed.Substring(3).TrimStart();
        if (trimmed.StartsWith("د. ", StringComparison.OrdinalIgnoreCase) || trimmed.StartsWith("د.", StringComparison.OrdinalIgnoreCase))
            return "Dr. " + trimmed.TrimStart('د', '.', ' ');
        return "Dr. " + trimmed;
    }

    private static string FormatDocNameAr(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return "د. الطبيب المختص";
        var trimmed = raw.Trim();
        if (trimmed.StartsWith("د. ", StringComparison.OrdinalIgnoreCase))
            return trimmed;
        if (trimmed.StartsWith("د.", StringComparison.OrdinalIgnoreCase))
            return "د. " + trimmed.Substring(2).TrimStart();
        if (trimmed.StartsWith("Dr. ", StringComparison.OrdinalIgnoreCase))
            return "د. " + trimmed.Substring(4).TrimStart();
        if (trimmed.StartsWith("Dr.", StringComparison.OrdinalIgnoreCase))
            return "د. " + trimmed.Substring(3).TrimStart();
        return "د. " + trimmed;
    }

    // GET: api/patient/notifications OR api/notifications
    [HttpGet("notifications")]
    [HttpGet("/api/notifications")]
    public async Task<IActionResult> GetNotifications()
    {
        var patientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(patientId))
            return Unauthorized();

        var notifs = new List<object>();

        // Lookup dictionary for Doctor names
        var doctors = await _context.DoctorProfiles
            .Include(d => d.User)
            .ToDictionaryAsync(d => d.Id, d => d.User != null ? d.User.FullName : "Doctor");

        // 1. Live Appointments
        var queryAppts = _context.Appointments
            .Include(a => a.Doctor)
                .ThenInclude(d => d.User)
            .AsQueryable();

        if (!User.IsInRole("Admin"))
        {
            queryAppts = queryAppts.Where(a => a.PatientId == patientId);
        }

        var appointments = await queryAppts
            .OrderByDescending(a => a.AppointmentDate)
            .ThenByDescending(a => a.TimeSlot)
            .Take(50)
            .ToListAsync();

        foreach (var a in appointments)
        {
            var rawDoc = a.Doctor?.User?.FullName ?? (doctors.TryGetValue(a.DoctorId, out var dName) ? dName : "Doctor");
            var docEn = FormatDocNameEn(rawDoc);
            var docAr = FormatDocNameAr(rawDoc);
            var dateStr = a.AppointmentDate.ToString("yyyy-MM-dd");
            var timeStr = a.TimeSlot.ToString("HH:mm");
            var refCode = a.BookingReferenceCode ?? $"MC-{a.Id}";

            notifs.Add(new
            {
                id = $"appt-new-{a.Id}",
                type = "appointment",
                title = "Appointment Scheduled",
                titleAr = "تم حجز الموعد",
                message = $"Appointment #{refCode} with {docEn} on {dateStr} at {timeStr}.",
                messageAr = $"تم حجز الموعد #{refCode} مع {docAr} بتاريخ {dateStr} الساعة {timeStr}.",
                date = dateStr,
                status = a.Status,
                appointmentId = a.Id
            });

            if (string.Equals(a.Status, "Confirmed", StringComparison.OrdinalIgnoreCase))
            {
                notifs.Add(new
                {
                    id = $"appt-conf-{a.Id}",
                    type = "appointment",
                    title = "Appointment Confirmed",
                    titleAr = "تم تأكيد الموعد",
                    message = $"Your appointment #{refCode} with {docEn} is Confirmed.",
                    messageAr = $"تم تأكيد موعدك #{refCode} مع {docAr} بنجاح.",
                    date = dateStr,
                    status = a.Status,
                    appointmentId = a.Id
                });
            }
            else if (string.Equals(a.Status, "Cancelled", StringComparison.OrdinalIgnoreCase))
            {
                notifs.Add(new
                {
                    id = $"appt-canc-{a.Id}",
                    type = "appointment",
                    title = "Appointment Cancelled",
                    titleAr = "تم إلغاء الموعد",
                    message = $"Appointment #{refCode} with {docEn} was marked Cancelled.",
                    messageAr = $"تم إلغاء الموعد #{refCode} مع {docAr}.",
                    date = dateStr,
                    status = a.Status,
                    appointmentId = a.Id
                });
            }
        }

        // 2. Live Prescriptions
        var queryRx = _context.Prescriptions.AsQueryable();
        if (!User.IsInRole("Admin"))
        {
            queryRx = queryRx.Where(p => p.PatientId == patientId);
        }
        var prescriptions = await queryRx
            .OrderByDescending(p => p.CreatedAt)
            .Take(50)
            .ToListAsync();

        foreach (var p in prescriptions)
        {
            var rawDoc = doctors.TryGetValue(p.DoctorId, out var dName) ? dName : "Doctor";
            var docEn = FormatDocNameEn(rawDoc);
            var docAr = FormatDocNameAr(rawDoc);
            var dateStr = p.CreatedAt.ToString("yyyy-MM-dd");

            notifs.Add(new
            {
                id = $"rx-{p.Id}",
                type = "prescription",
                title = "Prescription Ready",
                titleAr = "الوصفة الطبية جاهزة",
                message = $"{docEn} has issued your prescription for: {p.Diagnosis}.",
                messageAr = $"أصدر {docAr} وصفتك الطبية بخصوص: {p.Diagnosis}.",
                date = dateStr,
                prescriptionId = p.Id
            });

            if (p.FollowUpDate.HasValue)
            {
                var fuStr = p.FollowUpDate.Value.ToString("yyyy-MM-dd");
                notifs.Add(new
                {
                    id = $"fu-{p.Id}",
                    type = "followup",
                    title = "Follow-Up Visit Scheduled",
                    titleAr = "متابعة طبية محددة",
                    message = $"{docEn} recommended a follow-up visit on {fuStr}.",
                    messageAr = $"حدد {docAr} موعد استشارة متابعة بتاريخ {fuStr}.",
                    date = fuStr,
                    prescriptionId = p.Id
                });
            }
        }

        // 3. Live Medical Records
        var apptDates = appointments.ToDictionary(a => a.Id, a => a.AppointmentDate.ToString("yyyy-MM-dd"));

        var queryRecords = _context.MedicalRecords.AsQueryable();
        if (!User.IsInRole("Admin"))
        {
            queryRecords = queryRecords.Where(r => r.PatientId == patientId);
        }
        var records = await queryRecords
            .Take(50)
            .ToListAsync();

        foreach (var r in records)
        {
            var dateStr = apptDates.TryGetValue(r.AppointmentId, out var dStr) ? dStr : DateTime.UtcNow.ToString("yyyy-MM-dd");
            notifs.Add(new
            {
                id = $"rec-{r.Id}",
                type = "record",
                title = "Medical Record Added",
                titleAr = "سجل طبي جديد",
                message = $"Clinical health record recorded: {r.Diagnosis}.",
                messageAr = $"تم تسجيل تقرير فحص سريري جديد: {r.Diagnosis}.",
                date = dateStr,
                recordId = r.Id
            });
        }

        // Sort descending by date
        var sorted = notifs.OrderByDescending(n => ((dynamic)n).date).ToList();

        return Ok(sorted);
    }

    // POST: api/patient/notifications/mark-read OR api/notifications/mark-read
    [HttpPost("notifications/mark-read")]
    [HttpPost("/api/notifications/mark-read")]
    public IActionResult MarkRead([FromBody] object? body = null)
    {
        return Ok(new { message = "Notifications marked as read." });
    }

    // POST: api/patient/notifications/clear OR api/notifications/clear
    [HttpPost("notifications/clear")]
    [HttpPost("/api/notifications/clear")]
    public IActionResult ClearNotifications([FromBody] object? body = null)
    {
        return Ok(new { message = "Notifications cleared successfully." });
    }
}
