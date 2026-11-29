namespace MediCare.Services.DTOs.Doctors;

public class UpdateDoctorByAdminDto
{
    public string FullName { get; set; } = string.Empty;
    public string? Specialization { get; set; }
    public decimal ConsultationFee { get; set; }
    public int? DailyPatientLimit { get; set; }
    public string? WorkingDays { get; set; }
    public string? WorkStart { get; set; }
    public string? WorkEnd { get; set; }
    public int SlotDuration { get; set; } = 30;
    public bool? IsApproved { get; set; }
    public double? Rating { get; set; }
    public int? Experience { get; set; }
    public string? Bio { get; set; }
}
