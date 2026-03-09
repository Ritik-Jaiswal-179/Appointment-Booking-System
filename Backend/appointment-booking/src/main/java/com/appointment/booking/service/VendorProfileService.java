package com.appointment.booking.service;

import com.appointment.booking.dto.request.BlackoutDateRequest;
import com.appointment.booking.dto.request.UpdateBusinessProfileRequest;
import com.appointment.booking.dto.request.WorkingHoursRequest;
import com.appointment.booking.dto.response.VendorDetailResponse;
import com.appointment.booking.entity.Vendor;
import com.appointment.booking.entity.VendorBlackoutDate;
import com.appointment.booking.entity.VendorWorkingHours;
import com.appointment.booking.enums.SlotMode;
import com.appointment.booking.exception.BadRequestException;
import com.appointment.booking.exception.ConflictException;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.repository.VendorBlackoutDateRepository;
import com.appointment.booking.repository.VendorRepository;
import com.appointment.booking.repository.VendorWorkingHoursRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VendorProfileService {

    private final VendorRepository              vendorRepository;
    private final VendorWorkingHoursRepository  workingHoursRepository;
    private final VendorBlackoutDateRepository  blackoutDateRepository;

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    // ── Get own profile ───────────────────────────────────────────────────────

    public VendorDetailResponse getMyProfile(Long vendorId) {
        Vendor vendor = findVendor(vendorId);
        return VendorDetailResponse.from(vendor, baseUrl);
    }

    // ── Update business profile ───────────────────────────────────────────────

    @Transactional
    public VendorDetailResponse updateProfile(Long vendorId, UpdateBusinessProfileRequest request) {
        Vendor vendor = findVendor(vendorId);

        // Validate: FIXED mode requires fixedSlotDuration
        if (request.getSlotMode() == SlotMode.FIXED) {
            if (request.getFixedSlotDuration() == null || request.getFixedSlotDuration() < 5) {
                throw new BadRequestException("Fixed slot duration is required and must be at least 5 minutes");
            }
        }

        vendor.setBusinessName(request.getBusinessName());
        vendor.setBusinessAddress(request.getBusinessAddress());
        vendor.setBusinessPhone(request.getBusinessPhone());
        vendor.setBusinessEmail(request.getBusinessEmail());
        vendor.setDescription(request.getDescription());
        vendor.setSlotMode(request.getSlotMode());
        vendor.setFixedSlotDuration(request.getFixedSlotDuration());
        vendor.setReminderMinutes(request.getReminderMinutes());

        vendorRepository.save(vendor);
        return VendorDetailResponse.from(vendor, baseUrl);
    }

    // ── Working hours ─────────────────────────────────────────────────────────

    @Transactional
    public VendorDetailResponse updateWorkingHours(Long vendorId, WorkingHoursRequest request) {
        Vendor vendor = findVendor(vendorId);

        // Validate each day schedule
        for (WorkingHoursRequest.DaySchedule day : request.getSchedule()) {
            if (day.getDayOfWeek() < 0 || day.getDayOfWeek() > 6) {
                throw new BadRequestException("Invalid dayOfWeek: " + day.getDayOfWeek() + ". Must be 0-6.");
            }
            if (Boolean.TRUE.equals(day.getIsWorking())) {
                if (day.getStartTime() == null || day.getEndTime() == null) {
                    throw new BadRequestException("startTime and endTime are required for working days");
                }
                if (!day.getStartTime().isBefore(day.getEndTime())) {
                    throw new BadRequestException("startTime must be before endTime for day: " + day.getDayOfWeek());
                }
            }
        }

        // Delete existing and replace
        workingHoursRepository.deleteByVendorId(vendorId);

        List<VendorWorkingHours> newHours = request.getSchedule().stream()
                .map(day -> VendorWorkingHours.builder()
                        .vendor(vendor)
                        .dayOfWeek(day.getDayOfWeek())
                        .isWorking(day.getIsWorking())
                        .startTime(Boolean.TRUE.equals(day.getIsWorking()) ? day.getStartTime() : null)
                        .endTime(Boolean.TRUE.equals(day.getIsWorking()) ? day.getEndTime() : null)
                        .build())
                .toList();

        workingHoursRepository.saveAll(newHours);

        // Reload vendor with fresh working hours
        Vendor updated = findVendor(vendorId);
        return VendorDetailResponse.from(updated, baseUrl);
    }

    // ── Blackout dates ────────────────────────────────────────────────────────

    public List<VendorBlackoutDate> getBlackoutDates(Long vendorId) {
        findVendor(vendorId); // ensure vendor exists
        return blackoutDateRepository.findByVendorId(vendorId);
    }

    @Transactional
    public String addBlackoutDate(Long vendorId, BlackoutDateRequest request) {
        Vendor vendor = findVendor(vendorId);

        if (request.getBlackoutDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot add a blackout date in the past");
        }

        if (blackoutDateRepository.existsByVendorIdAndBlackoutDate(vendorId, request.getBlackoutDate())) {
            throw new ConflictException("Blackout date already exists: " + request.getBlackoutDate());
        }

        VendorBlackoutDate blackout = VendorBlackoutDate.builder()
                .vendor(vendor)
                .blackoutDate(request.getBlackoutDate())
                .reason(request.getReason())
                .build();

                blackoutDateRepository.save(blackout);
        return "Black-out date added successfully";
    }

    @Transactional
    public void removeBlackoutDate(Long vendorId, LocalDate date) {
        findVendor(vendorId);

        if (!blackoutDateRepository.existsByVendorIdAndBlackoutDate(vendorId, date)) {
            throw new ResourceNotFoundException("Blackout date not found: " + date);
        }

        blackoutDateRepository.deleteByVendorIdAndBlackoutDate(vendorId, date);
    }

    // ── QR Code ───────────────────────────────────────────────────────────────

    @Transactional
    public VendorDetailResponse generateQrCode(Long vendorId) {
        Vendor vendor = findVendor(vendorId);

        // Build the public booking URL and store QR code URL
        String publicUrl = baseUrl + "/book/" + vendor.getPublicSlug();
        String qrCodeUrl = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data="
                + java.net.URLEncoder.encode(publicUrl, java.nio.charset.StandardCharsets.UTF_8);

        vendor.setQrCodeUrl(qrCodeUrl);
        vendorRepository.save(vendor);

        return VendorDetailResponse.from(vendor, baseUrl);
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Vendor findVendor(Long vendorId) {
        return vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + vendorId));
    }
}
