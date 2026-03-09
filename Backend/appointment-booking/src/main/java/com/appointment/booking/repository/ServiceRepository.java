package com.appointment.booking.repository;

import com.appointment.booking.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceRepository extends JpaRepository<Service, Long> {
    List<Service> findByVendorId(Long vendorId);
    List<Service> findByVendorIdAndIsActiveTrue(Long vendorId);
}
