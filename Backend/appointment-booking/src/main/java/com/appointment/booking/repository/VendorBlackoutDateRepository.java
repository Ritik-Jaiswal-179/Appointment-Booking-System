package com.appointment.booking.repository;

import com.appointment.booking.entity.VendorBlackoutDate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface VendorBlackoutDateRepository extends JpaRepository<VendorBlackoutDate, Long> {
    List<VendorBlackoutDate> findByVendorId(Long vendorId);
    Optional<VendorBlackoutDate> findByVendorIdAndBlackoutDate(Long vendorId, LocalDate date);
    boolean existsByVendorIdAndBlackoutDate(Long vendorId, LocalDate date);
    void deleteByVendorIdAndBlackoutDate(Long vendorId, LocalDate date);
}
