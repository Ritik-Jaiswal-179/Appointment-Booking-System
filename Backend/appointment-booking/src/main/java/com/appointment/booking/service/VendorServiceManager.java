package com.appointment.booking.service;

import com.appointment.booking.dto.request.CreateServiceRequest;
import com.appointment.booking.dto.request.UpdateServiceRequest;
import com.appointment.booking.dto.response.ServiceResponse;
import com.appointment.booking.entity.Service;
import com.appointment.booking.entity.Vendor;
import com.appointment.booking.exception.BadRequestException;
import com.appointment.booking.exception.ResourceNotFoundException;
import com.appointment.booking.repository.ServiceRepository;
import com.appointment.booking.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@org.springframework.stereotype.Service
@RequiredArgsConstructor
public class VendorServiceManager {

    private final ServiceRepository serviceRepository;
    private final VendorRepository  vendorRepository;

    // ── Public: list active services for a vendor (used on booking page) ─────

    public List<ServiceResponse> getActiveServices(Long vendorId) {
        findVendor(vendorId);
        return serviceRepository.findByVendorIdAndIsActiveTrue(vendorId)
                .stream()
                .map(ServiceResponse::from)
                .toList();
    }

    // ── Vendor: list all services including inactive ───────────────────────────

    public List<ServiceResponse> getAllServices(Long vendorId) {
        findVendor(vendorId);
        return serviceRepository.findByVendorId(vendorId)
                .stream()
                .map(ServiceResponse::from)
                .toList();
    }

    // ── Vendor: get single service ────────────────────────────────────────────

    public ServiceResponse getService(Long vendorId, Long serviceId) {
        Service service = findService(serviceId, vendorId);
        return ServiceResponse.from(service);
    }

    // ── Vendor: create service ────────────────────────────────────────────────

    @Transactional
    public ServiceResponse createService(Long vendorId, CreateServiceRequest request) {
        Vendor vendor = findVendor(vendorId);

        Service service = Service.builder()
                .vendor(vendor)
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .durationMinutes(request.getDurationMinutes())
                .isActive(true)
                .build();

        return ServiceResponse.from(serviceRepository.save(service));
    }

    // ── Vendor: update service ────────────────────────────────────────────────

    @Transactional
    public ServiceResponse updateService(Long vendorId, Long serviceId, UpdateServiceRequest request) {
        Service service = findService(serviceId, vendorId);

        service.setName(request.getName());
        service.setDescription(request.getDescription());
        service.setPrice(request.getPrice());
        service.setDurationMinutes(request.getDurationMinutes());

        return ServiceResponse.from(serviceRepository.save(service));
    }

    // ── Vendor: soft delete (deactivate) ──────────────────────────────────────

    @Transactional
    public ServiceResponse deactivateService(Long vendorId, Long serviceId) {
        Service service = findService(serviceId, vendorId);

        if (!service.getIsActive()) {
            throw new BadRequestException("Service is already inactive");
        }

        service.setIsActive(false);
        return ServiceResponse.from(serviceRepository.save(service));
    }

    // ── Vendor: reactivate a deactivated service ──────────────────────────────

    @Transactional
    public ServiceResponse reactivateService(Long vendorId, Long serviceId) {
        Service service = findService(serviceId, vendorId);

        if (service.getIsActive()) {
            throw new BadRequestException("Service is already active");
        }

        service.setIsActive(true);
        return ServiceResponse.from(serviceRepository.save(service));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Vendor findVendor(Long vendorId) {
        return vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + vendorId));
    }

    private Service findService(Long serviceId, Long vendorId) {
        Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with id: " + serviceId));

        // Ensure the service belongs to this vendor
        if (!service.getVendor().getId().equals(vendorId)) {
            throw new ResourceNotFoundException("Service not found with id: " + serviceId);
        }

        return service;
    }
}
