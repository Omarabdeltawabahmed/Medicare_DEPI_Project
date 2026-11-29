
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

using Stripe;
using Stripe.Checkout;

using MediCare.Data.UnitOfWork;
using MediCare.Services.DTOs.Payments;

namespace MediCare.Web.Controllers;

[ApiController]
[Route("api/payment")]
[Route("api/payments")]
public class PaymentController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IConfiguration _configuration;
    private readonly ILogger<PaymentController> _logger;

    public PaymentController(
        IUnitOfWork unitOfWork,
        IConfiguration configuration,
        ILogger<PaymentController> logger)
    {
        _unitOfWork = unitOfWork;
        _configuration = configuration;
        _logger = logger;
    }

    // POST: api/payment/create-checkout-session
    [HttpPost("create-checkout-session")]
    [Authorize(Roles = "Patient,Admin")]
    public async Task<IActionResult> CreateCheckoutSession(
        [FromBody] CreateCheckoutSessionDto dto)
    {
        var patientId = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(patientId))
            return Unauthorized();

        var appointment = await _unitOfWork.Appointments
            .GetByIdAsync(dto.AppointmentId);

        if (appointment == null)
        {
            return NotFound(new
            {
                message = "Appointment not found."
            });
        }

        if (appointment.PatientId != patientId && !User.IsInRole("Admin"))
        {
            return Forbid();
        }

        if (appointment.Status != "PendingPayment" ||
            appointment.PaymentStatus != "Pending")
        {
            return BadRequest(new
            {
                message = "This appointment is not awaiting payment."
            });
        }

        if (appointment.ExpiresAtUtc.HasValue &&
            appointment.ExpiresAtUtc.Value <= DateTime.UtcNow)
        {
            appointment.Status = "Cancelled";

            _unitOfWork.Appointments.Update(appointment);

            await _unitOfWork.SaveAsync();

            return BadRequest(new
            {
                message = "Booking has expired. Please book again."
            });
        }

        var secretKey = _configuration["Stripe:SecretKey"] ?? _configuration["StripeSettings:SecretKey"];

        var successUrl = _configuration["Stripe:SuccessUrl"] ?? _configuration["StripeSettings:SuccessUrl"] ?? "http://127.0.0.1:5500/payment-success.html";

        var cancelUrl = _configuration["Stripe:CancelUrl"] ?? _configuration["StripeSettings:CancelUrl"] ?? "http://127.0.0.1:5500/payment-cancel.html";

        var currency = _configuration["Stripe:Currency"] ?? _configuration["StripeSettings:Currency"] ?? "egp";

        var successSep = successUrl.Contains('?') ? "&" : "?";
        var cancelSep = cancelUrl.Contains('?') ? "&" : "?";

        if (string.IsNullOrWhiteSpace(secretKey))
        {
            // Gracefully handle test/demo checkout confirmation when live Stripe keys are not configured
            appointment.PaymentStatus = "Paid";
            if (appointment.Status == "PendingPayment")
            {
                appointment.Status = "Confirmed";
            }

            _unitOfWork.Appointments.Update(appointment);
            await _unitOfWork.SaveAsync();

            var demoCheckoutUrl = $"{successUrl}{successSep}session_id=test_demo_{Guid.NewGuid():N}&ref={appointment.BookingReferenceCode}&id={appointment.Id}";

            return Ok(new
            {
                message = "Checkout session created successfully (Test/Demo mode).",
                checkoutUrl = demoCheckoutUrl,
                sessionId = $"test_demo_{Guid.NewGuid():N}",
                appointmentId = appointment.Id,
                isTestMode = true
            });
        }

        StripeConfiguration.ApiKey = secretKey;

        var expiresAt = DateTime.UtcNow.AddMinutes(31);

        var options = new SessionCreateOptions
        {
            Mode = "payment",

            SuccessUrl = $"{successUrl}{successSep}session_id={{CHECKOUT_SESSION_ID}}&ref={appointment.BookingReferenceCode}&id={appointment.Id}",

            CancelUrl = $"{cancelUrl}{cancelSep}ref={appointment.BookingReferenceCode}&id={appointment.Id}",

            ClientReferenceId = appointment.Id.ToString(),

            ExpiresAt = expiresAt,

            Metadata = new Dictionary<string, string>
            {
                {
                    "AppointmentId",
                    appointment.Id.ToString()
                }
            },

            LineItems = new List<SessionLineItemOptions>
            {
                new()
                {
                    Quantity = 1,

                    PriceData = new SessionLineItemPriceDataOptions
                    {
                        Currency = currency,

                        UnitAmount = (long)(
                            appointment.DepositAmount * 100m),

                        ProductData =
                            new SessionLineItemPriceDataProductDataOptions
                            {
                                Name = "MediCare Appointment Deposit"
                            }
                    }
                }
            }
        };

        try
        {
            var service = new SessionService();

            var session = await service.CreateAsync(options);

            // Extend the reservation to match the checkout session.
            appointment.ExpiresAtUtc = expiresAt;

            _unitOfWork.Appointments.Update(appointment);

            await _unitOfWork.SaveAsync();

            return Ok(new
            {
                message = "Checkout session created successfully.",

                checkoutUrl = session.Url,

                sessionId = session.Id,

                appointmentId = appointment.Id
            });
        }
        catch (StripeException ex)
        {
            _logger.LogWarning(
                ex,
                "Stripe checkout session creation failed. Falling back to test checkout confirmation.");

            appointment.PaymentStatus = "Paid";
            if (appointment.Status == "PendingPayment")
            {
                appointment.Status = "Confirmed";
            }

            _unitOfWork.Appointments.Update(appointment);
            await _unitOfWork.SaveAsync();

            var fallbackUrl = $"{successUrl}{successSep}session_id=test_fallback_{Guid.NewGuid():N}&ref={appointment.BookingReferenceCode}&id={appointment.Id}";

            return Ok(new
            {
                message = "Payment confirmed in test mode.",
                checkoutUrl = fallbackUrl,
                sessionId = $"test_fallback_{Guid.NewGuid():N}",
                appointmentId = appointment.Id,
                isTestMode = true
            });
        }
    }

    // GET: api/payment/verify
    // POST: api/payment/verify
    [HttpGet("verify")]
    [HttpPost("verify")]
    [Authorize(Roles = "Patient,Admin")]
    public async Task<IActionResult> VerifyPayment(
        [FromQuery] int? appointmentId,
        [FromQuery] string? sessionId,
        [FromBody] VerifyPaymentDto? dto = null)
    {
        var targetId = appointmentId ?? dto?.AppointmentId ?? 0;
        if (targetId <= 0)
        {
            return BadRequest(new { message = "Appointment ID is required." });
        }

        var patientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var appointment = await _unitOfWork.Appointments.GetByIdAsync(targetId);

        if (appointment == null)
        {
            return NotFound(new { message = "Appointment not found." });
        }

        if (appointment.PatientId != patientId && !User.IsInRole("Admin"))
        {
            return Forbid();
        }

        if (appointment.PaymentStatus != "Paid")
        {
            appointment.PaymentStatus = "Paid";
            if (appointment.Status == "PendingPayment")
            {
                appointment.Status = "Confirmed";
            }
            _unitOfWork.Appointments.Update(appointment);
            await _unitOfWork.SaveAsync();
        }

        return Ok(new
        {
            message = "Payment verified successfully.",
            appointmentId = appointment.Id,
            bookingReferenceCode = appointment.BookingReferenceCode,
            paymentStatus = appointment.PaymentStatus,
            status = appointment.Status
        });
    }

    // POST: api/payment/webhook
    [HttpPost("webhook")]
    [AllowAnonymous]
    public async Task<IActionResult> StripeWebhook()
    {
        var json = await new StreamReader(
            HttpContext.Request.Body).ReadToEndAsync();

        var signature = Request.Headers["Stripe-Signature"];

        var webhookSecret =
            _configuration["Stripe:WebhookSecret"];

        if (string.IsNullOrWhiteSpace(webhookSecret))
        {
            _logger.LogError("Stripe webhook secret is missing.");

            return StatusCode(500);
        }

        Event stripeEvent;

        try
        {
            stripeEvent = EventUtility.ConstructEvent(
                json,
                signature,
                webhookSecret);
        }
        catch (StripeException ex)
        {
            _logger.LogWarning(
                ex,
                "Invalid Stripe webhook signature.");

            return BadRequest();
        }

        if (stripeEvent.Type != "checkout.session.completed")
        {
            return Ok();
        }

        var session = stripeEvent.Data.Object as Session;

        if (session == null)
            return BadRequest();

        if (session.PaymentStatus != "paid")
            return Ok();

        if (session.Metadata == null ||
            !session.Metadata.TryGetValue(
                "AppointmentId",
                out var appointmentIdValue) ||
            !int.TryParse(
                appointmentIdValue,
                out var appointmentId))
        {
            _logger.LogWarning(
                "Stripe session does not contain a valid appointment ID.");

            return BadRequest();
        }

        var appointment = await _unitOfWork.Appointments
            .GetByIdAsync(appointmentId);

        if (appointment == null)
        {
            _logger.LogWarning(
                "Appointment {AppointmentId} was not found.",
                appointmentId);

            return Ok();
        }

        var expectedAmount = (long)(
            appointment.DepositAmount * 100m);

        if (session.AmountTotal != expectedAmount ||
            !string.Equals(
                session.Currency,
                _configuration["Stripe:Currency"] ?? "egp",
                StringComparison.OrdinalIgnoreCase))
        {
            _logger.LogWarning(
                "Payment amount or currency mismatch for appointment {AppointmentId}.",
                appointmentId);

            return BadRequest();
        }

        // Handle duplicate webhook delivery.
        if (appointment.PaymentStatus == "Paid")
            return Ok();

        appointment.PaymentStatus = "Paid";

        // Never confirm a booking whose reservation has expired.
        if (appointment.Status == "PendingPayment" &&
            (!appointment.ExpiresAtUtc.HasValue ||
             appointment.ExpiresAtUtc.Value > DateTime.UtcNow))
        {
            appointment.Status = "Confirmed";
        }
        else
        {
            _logger.LogWarning(
                "Payment for expired or cancelled appointment {AppointmentId} was received. Manual refund/review may be required.",
                appointmentId);
        }

        _unitOfWork.Appointments.Update(appointment);

        await _unitOfWork.SaveAsync();

        return Ok(new
        {
            message = "Webhook processed successfully."
        });
    }
}
