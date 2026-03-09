package com.appointment.booking.notification;

import com.appointment.booking.entity.Booking;

public class NotificationTemplates {

    // ── Booking Confirmation ──────────────────────────────────────────────────

    public static String confirmationSms(Booking booking) {
        return String.format(
            "Hi %s! Your appointment at %s is confirmed.\n" +
            "Date: %s | Time: %s\n" +
            "Booking ID: %s\n" +
            "Track/Cancel: Use your Booking ID + phone number.",
            booking.getCustomerName(),
            booking.getVendor().getBusinessName(),
            booking.getAppointmentDate(),
            booking.getStartTime(),
            booking.getBookingRef()
        );
    }

    public static String confirmationSubject(Booking booking) {
        return "Booking Confirmed — " + booking.getVendor().getBusinessName();
    }

    public static String confirmationEmail(Booking booking) {
        StringBuilder services = new StringBuilder();
        booking.getBookingServices().forEach(bs ->
            services.append(String.format(
                "<tr><td>%s</td><td>₹%.2f</td><td>%d mins</td></tr>",
                bs.getServiceName(), bs.getServicePrice(), bs.getServiceDuration()))
        );

        return String.format("""
            <html><body style="font-family: Arial, sans-serif; color: #333;">
              <h2 style="color: #1E4D8C;">Booking Confirmed ✅</h2>
              <p>Hi <strong>%s</strong>, your appointment has been confirmed!</p>
              <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;">
                <tr><td><strong>Booking ID</strong></td><td>%s</td></tr>
                <tr><td><strong>Business</strong></td><td>%s</td></tr>
                <tr><td><strong>Date</strong></td><td>%s</td></tr>
                <tr><td><strong>Time</strong></td><td>%s – %s</td></tr>
                <tr><td><strong>Address</strong></td><td>%s</td></tr>
              </table>
              <h3>Services Booked:</h3>
              <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;">
                <tr><th>Service</th><th>Price</th><th>Duration</th></tr>
                %s
              </table>
              <p><strong>Total: ₹%.2f</strong></p>
              <p style="color:#666; font-size:13px;">
                To cancel, use Booking ID <strong>%s</strong> and your phone number on our booking page.
                Cancellation is allowed up to 15 minutes before your appointment.
              </p>
            </body></html>
            """,
            booking.getCustomerName(),
            booking.getBookingRef(),
            booking.getVendor().getBusinessName(),
            booking.getAppointmentDate(),
            booking.getStartTime(), booking.getEndTime(),
            booking.getVendor().getBusinessAddress() != null
                    ? booking.getVendor().getBusinessAddress() : "N/A",
            services,
            booking.getTotalPrice(),
            booking.getBookingRef()
        );
    }

    // ── Reminder ──────────────────────────────────────────────────────────────

    public static String reminderSms(Booking booking) {
        return String.format(
            "Reminder: You have an appointment at %s today at %s.\n" +
            "Booking ID: %s\n" +
            "Address: %s",
            booking.getVendor().getBusinessName(),
            booking.getStartTime(),
            booking.getBookingRef(),
            booking.getVendor().getBusinessAddress() != null
                    ? booking.getVendor().getBusinessAddress() : "Contact vendor for address"
        );
    }

    public static String reminderSubject(Booking booking) {
        return "Reminder — Your appointment at " + booking.getVendor().getBusinessName()
                + " is coming up!";
    }

    public static String reminderEmail(Booking booking) {
        return String.format("""
            <html><body style="font-family: Arial, sans-serif; color: #333;">
              <h2 style="color: #E67E22;">Appointment Reminder ⏰</h2>
              <p>Hi <strong>%s</strong>, just a reminder about your upcoming appointment!</p>
              <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;">
                <tr><td><strong>Business</strong></td><td>%s</td></tr>
                <tr><td><strong>Date</strong></td><td>%s</td></tr>
                <tr><td><strong>Time</strong></td><td>%s</td></tr>
                <tr><td><strong>Address</strong></td><td>%s</td></tr>
                <tr><td><strong>Booking ID</strong></td><td>%s</td></tr>
              </table>
              <p style="color:#666; font-size:13px;">
                Please arrive on time. If you need to cancel, you can do so up to 15 minutes before your appointment.
              </p>
            </body></html>
            """,
            booking.getCustomerName(),
            booking.getVendor().getBusinessName(),
            booking.getAppointmentDate(),
            booking.getStartTime(),
            booking.getVendor().getBusinessAddress() != null
                    ? booking.getVendor().getBusinessAddress() : "N/A",
            booking.getBookingRef()
        );
    }

    // ── Cancellation ──────────────────────────────────────────────────────────

    public static String cancellationSms(Booking booking) {
        return String.format(
            "Your appointment at %s on %s at %s (Booking ID: %s) has been cancelled.\n" +
            "Contact us at %s if you have questions.",
            booking.getVendor().getBusinessName(),
            booking.getAppointmentDate(),
            booking.getStartTime(),
            booking.getBookingRef(),
            booking.getVendor().getBusinessPhone() != null
                    ? booking.getVendor().getBusinessPhone() : "the business"
        );
    }

    public static String cancellationSubject(Booking booking) {
        return "Booking Cancelled — " + booking.getVendor().getBusinessName();
    }

    public static String cancellationEmail(Booking booking) {
        return String.format("""
            <html><body style="font-family: Arial, sans-serif; color: #333;">
              <h2 style="color: #E74C3C;">Booking Cancelled ❌</h2>
              <p>Hi <strong>%s</strong>, your booking has been cancelled.</p>
              <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;">
                <tr><td><strong>Booking ID</strong></td><td>%s</td></tr>
                <tr><td><strong>Business</strong></td><td>%s</td></tr>
                <tr><td><strong>Date</strong></td><td>%s</td></tr>
                <tr><td><strong>Time</strong></td><td>%s</td></tr>
              </table>
              <p>If you'd like to rebook, visit our booking page.</p>
              <p style="color:#666; font-size:13px;">
                Questions? Contact us at %s
              </p>
            </body></html>
            """,
            booking.getCustomerName(),
            booking.getBookingRef(),
            booking.getVendor().getBusinessName(),
            booking.getAppointmentDate(),
            booking.getStartTime(),
            booking.getVendor().getBusinessPhone() != null
                    ? booking.getVendor().getBusinessPhone() : "the business directly"
        );
    }

    private NotificationTemplates() {}
}
