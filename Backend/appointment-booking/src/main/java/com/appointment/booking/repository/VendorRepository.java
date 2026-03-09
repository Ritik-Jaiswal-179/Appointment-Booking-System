package com.appointment.booking.repository;

import com.appointment.booking.entity.Vendor;
import com.appointment.booking.enums.VendorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VendorRepository extends JpaRepository<Vendor, Long> {
    Optional<Vendor> findByEmail(String email);
    Optional<Vendor> findByPublicSlug(String publicSlug);
    boolean existsByEmail(String email);
    boolean existsByPublicSlug(String publicSlug);
    List<Vendor> findByStatus(VendorStatus status);
}
