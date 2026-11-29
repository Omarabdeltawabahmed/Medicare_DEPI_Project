using System.ComponentModel.DataAnnotations;

namespace MediCare.Data.Models;

public class ClinicSetting
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string ClinicName { get; set; } = "MediCare Clinic";

    [Required]
    [MaxLength(200)]
    public string Email { get; set; } = "info@medicare.example";

    [Required]
    [MaxLength(50)]
    public string Phone { get; set; } = "+20 100 000 0000";

    public int SlotDuration { get; set; } = 30;

    public decimal DepositPercent { get; set; } = 25m;

    [MaxLength(10)]
    public string Currency { get; set; } = "EGP";

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
