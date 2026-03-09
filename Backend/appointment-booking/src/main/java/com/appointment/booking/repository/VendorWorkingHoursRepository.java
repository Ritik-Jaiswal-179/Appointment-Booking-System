package com.appointment.booking.repository;

import com.appointment.booking.entity.VendorWorkingHours;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VendorWorkingHoursRepository extends JpaRepository<VendorWorkingHours, Long> {
    List<VendorWorkingHours> findByVendorId(Long vendorId);
    void deleteByVendorId(Long vendorId);
}
