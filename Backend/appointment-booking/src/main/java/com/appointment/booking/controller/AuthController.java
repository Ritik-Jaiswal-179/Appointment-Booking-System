package com.appointment.booking.controller;

import com.appointment.booking.dto.request.AdminRegisterRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import com.appointment.booking.dto.request.LoginRequest;
import com.appointment.booking.dto.request.VendorRegisterRequest;
import com.appointment.booking.dto.response.ApiResponse;
import com.appointment.booking.dto.response.AuthResponse;
import com.appointment.booking.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Auth", description = "Vendor registration and login for vendors and admins")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/auth/vendor/register
     * Vendor self-registration. Returns vendor info (no token — pending approval).
     */
    @PostMapping("/vendor/register")
    public ResponseEntity<ApiResponse<AuthResponse>> registerVendor(
            @Valid @RequestBody VendorRegisterRequest request) {

        AuthResponse response = authService.registerVendor(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Registration successful. Please wait for admin approval before logging in.",
                        response));
    }

    /**
     * POST /api/auth/vendor/login
     * Vendor login. Returns JWT token.
     */
    @PostMapping("/vendor/login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginVendor(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = authService.loginVendor(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }





    /**
     * POST /api/auth/admin/register
     * admin self-registration. Returns admin info (no token — pending approval).
     */
    @PostMapping("/admin/register")
    public ResponseEntity<ApiResponse<AuthResponse>> registerAdmin(
            @Valid @RequestBody AdminRegisterRequest request) {

        AuthResponse response = authService.registerAdmin(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Admin registration successful.",
                        response));
    }


    /**
     * POST /api/auth/admin/login
     * Admin login. Returns JWT token.
     */
    @PostMapping("/admin/login")
    public ResponseEntity<ApiResponse<AuthResponse>> loginAdmin(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = authService.loginAdmin(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }
}
