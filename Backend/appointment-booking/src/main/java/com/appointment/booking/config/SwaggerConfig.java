package com.appointment.booking.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class SwaggerConfig {

    @Value("${app.base-url:http://localhost:8080}")
    private String baseUrl;

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Appointment Booking Platform API")
                        .description("""
                                Multi-vendor appointment booking platform API.
                                
                                **Roles:**
                                - `ADMIN` — Super admin managing vendor approvals
                                - `VENDOR` — Business owner managing bookings and services
                                - `PUBLIC` — No auth required (customer booking flow)
                                
                                **Authentication:**
                                Login via `/api/auth/admin/login` or `/api/auth/vendor/login`
                                and pass the returned token as `Bearer <token>` in the Authorization header.
                                """)
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Appointment Booking Support")
                                .email("support@appointmentapp.com")))
                .servers(List.of(
                        new Server().url(baseUrl).description("Local Development Server")
                ))
                .addSecurityItem(new SecurityRequirement().addList("Bearer Authentication"))
                .components(new Components()
                        .addSecuritySchemes("Bearer Authentication",
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Enter JWT token obtained from login endpoint")));
    }
}
