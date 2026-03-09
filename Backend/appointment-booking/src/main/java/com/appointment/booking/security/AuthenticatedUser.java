package com.appointment.booking.security;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Stored as the principal in SecurityContextHolder after JWT validation.
 * Access in any controller via:
 *   @AuthenticationPrincipal AuthenticatedUser user
 */
@Getter
@AllArgsConstructor
public class AuthenticatedUser {
    private final Long id;
    private final String email;
    private final String role;
}
