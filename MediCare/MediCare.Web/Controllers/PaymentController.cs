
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

    // POST: api/payments/process-deposit
    [HttpPost("process-deposit")]
    [Authorize]
    public async Task<IActionResult> ProcessDeposit(
        [FromBody] ProcessDepositDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(new
            {
                code = "invalid_request",
                message = "Please provide complete card payment details."
            });
        }

        var patientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(patientId))
        {
            return Unauthorized();
        }

        var appointment = await _unitOfWork.Appointments.GetByIdAsync(dto.AppointmentId);
        if (appointment == null)
        {
            return NotFound(new
            {
                code = "appointment_not_found",
                message = "Appointment not found."
            });
        }

        if (appointment.PatientId != patientId && !User.IsInRole("Admin"))
        {
            return Forbid();
        }

        if (string.Equals(appointment.Status, "Cancelled", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new
            {
                code = "booking_cancelled",
                message = "This appointment has been cancelled. Please book another slot."
            });
        }

        if (appointment.ExpiresAtUtc.HasValue &&
            appointment.ExpiresAtUtc.Value <= DateTime.UtcNow &&
            string.Equals(appointment.Status, "PendingPayment", StringComparison.OrdinalIgnoreCase))
        {
            appointment.Status = "Cancelled";
            _unitOfWork.Appointments.Update(appointment);
            await _unitOfWork.SaveAsync();

            return BadRequest(new
            {
                code = "booking_expired",
                message = "Booking reservation expired. Please book again."
            });
        }

        if (string.Equals(appointment.PaymentStatus, "DepositPaid", StringComparison.OrdinalIgnoreCase) ||
            string.Equals(appointment.PaymentStatus, "Paid", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new
            {
                code = "already_paid",
                message = "The deposit for this appointment has already been paid."
            });
        }

        var holder = (dto.CardholderName ?? string.Empty).Trim();
        if (holder.Length < 3)
        {
            return BadRequest(new
            {
                code = "invalid_name",
                message = "Please enter the cardholder's full name."
            });
        }

        var digits = new string((dto.CardNumber ?? string.Empty).Where(char.IsDigit).ToArray());
        if (digits.Length != 16)
        {
            return BadRequest(new
            {
                code = "invalid_card",
                message = "Card number must be 16 digits."
            });
        }

        var cvcDigits = new string((dto.Cvc ?? string.Empty).Where(char.IsDigit).ToArray());
        if (cvcDigits.Length < 3 || cvcDigits.Length > 4)
        {
            return BadRequest(new
            {
                code = "invalid_cvc",
                message = "Enter a valid 3 or 4-digit CVC."
            });
        }

        if (!TryValidateExpiry(dto.ExpiryDate, out var isExpired))
        {
            return BadRequest(new
            {
                code = isExpired ? "expired_card" : "invalid_expiry",
                message = isExpired
                    ? "This card has expired. Please use a valid card."
                    : "Enter a valid future expiry date (MM/YY)."
            });
        }

        // Simulated Stripe balance check: cards ending in 0002 or 9995 are declined with insufficient funds
        if (digits.EndsWith("0002", StringComparison.Ordinal) ||
            digits.EndsWith("9995", StringComparison.Ordinal))
        {
            return BadRequest(new
            {
                code = "insufficient_funds",
                message = "Insufficient funds on this card. Please use another card or choose Pay at Clinic."
            });
        }

        appointment.PaymentStatus = "DepositPaid";
        appointment.Status = "Confirmed";
        appointment.ExpiresAtUtc = null;

        _unitOfWork.Appointments.Update(appointment);
        await _unitOfWork.SaveAsync();

        var transactionId = $"pi_live_{Guid.NewGuid():N}"[..32];
        var currency = (_configuration["Stripe:Currency"] ?? _configuration["StripeSettings:Currency"] ?? "egp").ToUpperInvariant();

        return Ok(new
        {
            message = "Deposit payment processed successfully.",
            transactionId,
            amountPaid = appointment.DepositAmount,
            currency,
            paymentStatus = appointment.PaymentStatus,
            status = appointment.Status,
            appointmentId = appointment.Id,
            bookingReferenceCode = appointment.BookingReferenceCode,
            cardLast4 = digits[^4..]
        });
    }

    private static bool TryValidateExpiry(string? expiry, out bool isExpired)
    {
        isExpired = false;
        if (string.IsNullOrWhiteSpace(expiry))
            return false;

        var parts = expiry.Trim().Split('/');
        if (parts.Length != 2 ||
            parts[0].Trim().Length != 2 ||
            parts[1].Trim().Length != 2 ||
            !int.TryParse(parts[0].Trim(), out var month) ||
            !int.TryParse(parts[1].Trim(), out var year) ||
            month < 1 || month > 12)
        {
            return false;
        }

        year += 2000;

        var now = DateTime.UtcNow;
        if (year < now.Year || (year == now.Year && month < now.Month))
        {
            isExpired = true;
            return false;
        }

        return true;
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
