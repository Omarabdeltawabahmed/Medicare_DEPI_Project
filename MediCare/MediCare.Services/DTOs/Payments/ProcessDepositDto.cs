using System.ComponentModel.DataAnnotations;

namespace MediCare.Services.DTOs.Payments;

public class ProcessDepositDto
{
    [Required]
    public int AppointmentId { get; set; }

    [Required]
    [MinLength(2)]
    public string CardholderName { get; set; } = string.Empty;

    [Required]
    public string CardNumber { get; set; } = string.Empty;

    [Required]
    public string ExpiryDate { get; set; } = string.Empty;

    [Required]
    public string Cvc { get; set; } = string.Empty;
}
