namespace MediCare.Services.DTOs.Settings;

public class ClinicSettingsDto
{
    public string? ClinicName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public int? SlotDuration { get; set; }
    public decimal? DepositPercent { get; set; }
    public string? Currency { get; set; }
}
