namespace MediCare.Services.DTOs.Payments;

public class VerifyPaymentDto
{
    public int AppointmentId { get; set; }
    public string? SessionId { get; set; }
}
