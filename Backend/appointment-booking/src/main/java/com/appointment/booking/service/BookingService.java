package com.appointment.booking.service;

import com.appointment.booking.dto.request.CreateBookingRequest;
import com.appointment.booking.dto.response.BookingResponse;
import com.appointment.booking.entity.*;
import com.appointment.booking.enums.BookingStatus;
import com.appointment.booking.enums.VendorStatus;
import com.appointment.booking.exception.*;
import com.appointment.booking.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookingService {

    private static final int MAX_BOOKINGS_PER_PHONE_PER_DAY = 2;
    private static final int CANCELLATION_CUTOFF_MINUTES    = 15;

    private final BookingRepository     bookingRepository;
    private final VendorRepository      vendorRepository;
    private final ServiceRepository     serviceRepository;
    private final SlotLockRepository    slotLockRepository;
    private final SlotGenerationService slotGenerationService;
    private final SlotLockService       slotLockService;
    private final NotificationService   notificationService;

    // ── Create Booking ────────────────────────────────────────────────────────

    @Transactional
    public BookingResponse createBooking(Long vendorId, CreateBookingRequest request) {

        // 1. Idempotency — return existing booking if same key submitted again
        if (request.getIdempotencyKey() != null) {
            var existing = bookingRepository.findAll().stream()
                    .filter(b -> request.getIdempotencyKey().equals(b.getIdempotencyKey()))
                    .findFirst();
            if (existing.isPresent()) {
                log.info("Idempotent request — returning existing booking {}", existing.get().getBookingRef());
                return BookingResponse.from(existing.get());
            }
        }

        // 2. Validate vendor is active
        Vendor vendor = vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));

        if (vendor.getStatus() == VendorStatus.STOPPED) {
            throw new VendorNotActiveException("This business is temporarily unavailable.");
        }
        if (vendor.getStatus() != VendorStatus.ACTIVE) {
            throw new VendorNotActiveException("This vendor is not accepting bookings.");
        }

        // 3. Validate appointment date is not in the past
        if (request.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot book an appointment in the past");
        }

        // 4. Load and validate selected services
        List<com.appointment.booking.entity.Service> services = loadAndValidateServices(
                vendorId, request.getServiceIds());

        // 5. Calculate totals
        int totalDuration = services.stream()
                .mapToInt(com.appointment.booking.entity.Service::getDurationMinutes).sum();
        BigDecimal totalPrice = services.stream()
                .map(com.appointment.booking.entity.Service::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        LocalTime endTime = request.getStartTime().plusMinutes(totalDuration);

        // 6. Daily booking limit check (max 2 active bookings per phone per day)
        long activeBookingsToday = bookingRepository.countActiveBookingsByPhoneAndDate(
                request.getCustomerPhone(), request.getAppointmentDate());

        if (activeBookingsToday >= MAX_BOOKINGS_PER_PHONE_PER_DAY) {
            throw new BookingLimitExceededException(
                    "Maximum " + MAX_BOOKINGS_PER_PHONE_PER_DAY +
                    " bookings allowed per phone number per day.");
        }

        // 7. Re-booking warning — same service same phone same day
        if (!request.isConfirmedRebooking()) {
            for (com.appointment.booking.entity.Service service : services) {
                long sameServiceCount = bookingRepository.countSameServiceBooking(
                        request.getCustomerPhone(), request.getAppointmentDate(), service.getId());
                if (sameServiceCount > 0) {
                    throw new ConflictException(
                            "REBOOKING_WARNING:You already have a booking for '"
                            + service.getName() + "' today. Do you want to book again?");
                }
            }
        }

        // 8. Acquire slot lock (concurrency safe)
        String sessionToken = UUID.randomUUID().toString();
        SlotLock lock = slotLockService.acquireLock(
                vendorId, request.getAppointmentDate(),
                request.getStartTime(), endTime, sessionToken);

        // 9. Build booking
        Booking booking = Booking.builder()
                .bookingRef(generateBookingRef())
                .vendor(vendor)
                .customerName(request.getCustomerName())
                .customerPhone(request.getCustomerPhone())
                .customerEmail(request.getCustomerEmail())
                .appointmentDate(request.getAppointmentDate())
                .startTime(request.getStartTime())
                .endTime(endTime)
                .status(BookingStatus.CONFIRMED)
                .totalPrice(totalPrice)
                .totalDuration(totalDuration)
                .idempotencyKey(request.getIdempotencyKey())
                .bookingServices(new ArrayList<>())
                .build();

        // 10. Attach service snapshots
        for (com.appointment.booking.entity.Service service : services) {
            com.appointment.booking.entity.BookingService bs = com.appointment.booking.entity.BookingService.builder()
                    .booking(booking)
                    .service(service)
                    .serviceName(service.getName())
                    .servicePrice(service.getPrice())
                    .serviceDuration(service.getDurationMinutes())
                    .build();
            booking.getBookingServices().add(bs);
        }

        Booking saved = bookingRepository.save(booking);

        // 11. Convert lock to confirmed booking
        lock.setBooking(saved);
        slotLockRepository.save(lock);

        // 12. Send confirmation notifications (async — non-blocking)
        notificationService.sendBookingConfirmation(saved);

        // 13. Schedule reminder notification
        notificationService.scheduleReminders(saved);

        log.info("Booking created: {} for vendor {} on {}",
                saved.getBookingRef(), vendorId, request.getAppointmentDate());

        return BookingResponse.from(saved);
    }

    // ── Get available slots ───────────────────────────────────────────────────

    public List<com.appointment.booking.dto.response.SlotResponse> getAvailableSlots(
            Long vendorId, LocalDate date, List<Long> serviceIds) {

        // Calculate total duration from selected services
        List<com.appointment.booking.entity.Service> services = loadAndValidateServices(vendorId, serviceIds);
        int totalDuration = services.stream()
                .mapToInt(com.appointment.booking.entity.Service::getDurationMinutes).sum();

        return slotGenerationService.getAvailableSlots(vendorId, date, totalDuration);
    }

    // ── Track booking (customer self-service) ────────────────────────────────

    public BookingResponse trackBooking(String bookingRef, String phone) {
        Booking booking = bookingRepository.findByBookingRefAndCustomerPhone(bookingRef, phone)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No booking found with this ID and phone number combination"));

        return BookingResponse.from(booking);
    }

    // ── Cancel booking ────────────────────────────────────────────────────────

    @Transactional
    public BookingResponse cancelBooking(String bookingRef, String phone) {
        Booking booking = bookingRepository.findByBookingRefAndCustomerPhone(bookingRef, phone)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No booking found with this ID and phone number combination"));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new BadRequestException("Only confirmed bookings can be cancelled. Current status: "
                    + booking.getStatus());
        }

        // Enforce 15-minute cancellation cutoff
        LocalDateTime appointmentDateTime = LocalDateTime.of(
                booking.getAppointmentDate(), booking.getStartTime());
        LocalDateTime cutoff = appointmentDateTime.minusMinutes(CANCELLATION_CUTOFF_MINUTES);

        if (LocalDateTime.now().isAfter(cutoff)) {
            throw new BadRequestException(
                    "Cancellation is not allowed within " + CANCELLATION_CUTOFF_MINUTES +
                    " minutes of the appointment.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(LocalDateTime.now());
        bookingRepository.save(booking);

        log.info("Booking cancelled: {}", bookingRef);
        return BookingResponse.from(booking);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private List<com.appointment.booking.entity.Service> loadAndValidateServices(
            Long vendorId, List<Long> serviceIds) {

        List<com.appointment.booking.entity.Service> services = new ArrayList<>();

        for (Long serviceId : serviceIds) {
            com.appointment.booking.entity.Service service = serviceRepository.findById(serviceId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Service not found with id: " + serviceId));

            if (!service.getVendor().getId().equals(vendorId)) {
                throw new BadRequestException("Service " + serviceId + " does not belong to this vendor");
            }

            if (!service.getIsActive()) {
                throw new BadRequestException("Service '" + service.getName() + "' is no longer available");
            }

            services.add(service);
        }

        return services;
    }

    private String generateBookingRef() {
        // Format: BK-YYYYMMDD-XXXXX (e.g. BK-20240315-A3X9K)
        String date    = LocalDate.now().toString().replace("-", "");
        String suffix  = UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        String ref     = "BK-" + date + "-" + suffix;

        // Ensure uniqueness (extremely rare collision but safe to check)
        while (bookingRepository.findByBookingRef(ref).isPresent()) {
            suffix = UUID.randomUUID().toString().substring(0, 5).toUpperCase();
            ref    = "BK-" + date + "-" + suffix;
        }

        return ref;
    }
}
