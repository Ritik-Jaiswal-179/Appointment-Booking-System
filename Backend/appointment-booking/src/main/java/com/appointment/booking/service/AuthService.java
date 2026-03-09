package com.appointment.booking.service;

import com.appointment.booking.dto.request.AdminRegisterRequest;
import com.appointment.booking.dto.request.LoginRequest;
import com.appointment.booking.dto.request.VendorRegisterRequest;
import com.appointment.booking.dto.response.AuthResponse;
import com.appointment.booking.entity.Admin;
import com.appointment.booking.entity.Vendor;
import com.appointment.booking.enums.VendorStatus;
import com.appointment.booking.exception.BadRequestException;
import com.appointment.booking.exception.ConflictException;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.repository.AdminRepository;
import com.appointment.booking.repository.VendorRepository;
import com.appointment.booking.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final VendorRepository vendorRepository;
    private final AdminRepository  adminRepository;
    private final PasswordEncoder  passwordEncoder;
    private final JwtUtils         jwtUtils;

    // ── Vendor Registration ───────────────────────────────────────────────────
    @Transactional
    public AuthResponse registerVendor(VendorRegisterRequest request) {
        if (vendorRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email already registered: " + request.getEmail());
        }

        String slug = generateUniqueSlug(request.getBusinessName());

        Vendor vendor = Vendor.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .businessName(request.getBusinessName())
                .businessAddress(request.getBusinessAddress())
                .businessPhone(request.getBusinessPhone())
                .businessEmail(request.getBusinessEmail())
                .description(request.getDescription())
                .status(VendorStatus.PENDING)
                .publicSlug(slug)
                .build();

        vendorRepository.save(vendor);

        // No token issued yet — vendor must wait for admin approval
        return AuthResponse.builder()
                .role("VENDOR")
                .id(vendor.getId())
                .email(vendor.getEmail())
                .name(vendor.getFullName())
                .build();
    }

    // ── Vendor Login ──────────────────────────────────────────────────────────
    public AuthResponse loginVendor(LoginRequest request) {
        Vendor vendor = vendorRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("No account found with this email"));

        if (!passwordEncoder.matches(request.getPassword(), vendor.getPasswordHash())) {
            throw new BadRequestException("Invalid email or password");
        }

        if (vendor.getStatus() == VendorStatus.PENDING) {
            throw new BadRequestException("Your account is pending admin approval");
        }

        if (vendor.getStatus() == VendorStatus.REJECTED) {
            throw new BadRequestException("Your registration was rejected. Reason: "
                    + (vendor.getRejectionReason() != null ? vendor.getRejectionReason() : "Contact support"));
        }

        if (vendor.getStatus() == VendorStatus.STOPPED) {
            throw new BadRequestException("Your business has been temporarily stopped. Contact support.");
        }

        String token = jwtUtils.generateToken(vendor.getEmail(), "VENDOR", vendor.getId());

        return AuthResponse.builder()
                .token(token)
                .role("VENDOR")
                .id(vendor.getId())
                .email(vendor.getEmail())
                .name(vendor.getFullName())
                .build();
    }
    
    // ── Admin Register ───────────────────────────────────────────────────────────
    @Transactional
    public AuthResponse registerAdmin(AdminRegisterRequest request) {
        if (adminRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email already registered: " + request.getEmail());
        }
        Admin admin = Admin.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .build();

        adminRepository.save(admin);

        // No token issued yet — vendor must wait for admin approval
        return AuthResponse.builder()
                .role("ADMIN")
                .id(admin.getId())
                .email(admin.getEmail())
                .name(admin.getFullName())
                .build();
    }

    // ── Admin Login ───────────────────────────────────────────────────────────
    public AuthResponse loginAdmin(LoginRequest request) {
        Admin admin = adminRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("No admin account found with this email"));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            throw new BadRequestException("Invalid email or password");
        }

        String token = jwtUtils.generateToken(admin.getEmail(), "ADMIN", admin.getId());

        return AuthResponse.builder()
                .token(token)
                .role("ADMIN")
                .id(admin.getId())
                .email(admin.getEmail())
                .name(admin.getFullName())
                .build();
    }

    // ── Slug Generation ───────────────────────────────────────────────────────
    private String generateUniqueSlug(String businessName) {
        String base = toSlug(businessName);
        String slug = base;
        int counter = 1;
        while (vendorRepository.existsByPublicSlug(slug)) {
            slug = base + "-" + counter++;
        }
        return slug;
    }

    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9]+");

    private String toSlug(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        return NON_ALPHANUMERIC
                .matcher(normalized.toLowerCase(Locale.ENGLISH))
                .replaceAll("-")
                .replaceAll("^-|-$", "");
    }
}
