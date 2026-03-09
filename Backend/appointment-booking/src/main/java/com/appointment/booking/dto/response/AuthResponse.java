package com.appointment.booking.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponse {
    private String token;
    private String role;
    private Long id;
    private String email;
    private String name;
}
