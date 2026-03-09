-- ============================================================
--  V1__initial_schema.sql
--  Flyway Migration — Multi-Vendor Appointment Booking Platform
-- ============================================================

-- ============================================================
-- ENUM TYPES
-- ============================================================
CREATE TYPE vendor_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'STOPPED');
CREATE TYPE slot_mode AS ENUM ('FIXED', 'SERVICE_BASED');
CREATE TYPE booking_status AS ENUM ('CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW');
CREATE TYPE notification_type AS ENUM ('BOOKING_CONFIRMATION', 'REMINDER', 'CANCELLATION');
CREATE TYPE notification_channel AS ENUM ('SMS', 'EMAIL', 'WHATSAPP');
CREATE TYPE notification_status AS ENUM ('PENDING', 'SENT', 'FAILED');

-- ============================================================
-- 1. ADMINS
-- ============================================================
CREATE TABLE admins (
    id                  BIGSERIAL PRIMARY KEY,
    email               VARCHAR(255) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    full_name           VARCHAR(255) NOT NULL,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. VENDORS
-- ============================================================
CREATE TABLE vendors (
    id                  BIGSERIAL PRIMARY KEY,
    full_name           VARCHAR(255) NOT NULL,
    email               VARCHAR(255) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    phone               VARCHAR(20),
    business_name       VARCHAR(255) NOT NULL,
    business_address    TEXT,
    business_phone      VARCHAR(20),
    business_email      VARCHAR(255),
    description         TEXT,
    status              vendor_status NOT NULL DEFAULT 'PENDING',
    rejection_reason    TEXT,
    approved_at         TIMESTAMP,
    approved_by         BIGINT REFERENCES admins(id),
    slot_mode           slot_mode NOT NULL DEFAULT 'FIXED',
    fixed_slot_duration INT,
    reminder_minutes    INT NOT NULL DEFAULT 30,
    public_slug         VARCHAR(100) NOT NULL UNIQUE,
    qr_code_url         TEXT,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. VENDOR WORKING HOURS
-- ============================================================
CREATE TABLE vendor_working_hours (
    id                  BIGSERIAL PRIMARY KEY,
    vendor_id           BIGINT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    day_of_week         BIGINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time          TIME NOT NULL,
    end_time            TIME NOT NULL,
    is_working          BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (vendor_id, day_of_week)
);

-- ============================================================
-- 4. VENDOR BLACKOUT DATES
-- ============================================================
CREATE TABLE vendor_blackout_dates (
    id                  BIGSERIAL PRIMARY KEY,
    vendor_id           BIGINT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    blackout_date       DATE NOT NULL,
    reason              VARCHAR(255),
    UNIQUE (vendor_id, blackout_date)
);

-- ============================================================
-- 5. SERVICES
-- ============================================================
CREATE TABLE services (
    id                  BIGSERIAL PRIMARY KEY,
    vendor_id           BIGINT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    name                VARCHAR(255) NOT NULL,
    description         TEXT,
    price               NUMERIC(10, 2) NOT NULL,
    duration_minutes    INT NOT NULL,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 6. BOOKINGS
-- ============================================================
CREATE TABLE bookings (
    id                  BIGSERIAL PRIMARY KEY,
    booking_ref         VARCHAR(20) NOT NULL UNIQUE,
    vendor_id           BIGINT NOT NULL REFERENCES vendors(id),
    customer_name       VARCHAR(255) NOT NULL,
    customer_phone      VARCHAR(20) NOT NULL,
    customer_email      VARCHAR(255),
    appointment_date    DATE NOT NULL,
    start_time          TIME NOT NULL,
    end_time            TIME NOT NULL,
    status              booking_status NOT NULL DEFAULT 'CONFIRMED',
    cancelled_at        TIMESTAMP,
    cancellation_reason TEXT,
    completed_at        TIMESTAMP,
    idempotency_key     VARCHAR(255) UNIQUE,
    total_price         NUMERIC(10, 2) NOT NULL,
    total_duration      INT NOT NULL,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 7. BOOKING SERVICES
-- ============================================================
CREATE TABLE booking_services (
    id                  BIGSERIAL PRIMARY KEY,
    booking_id          BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    service_id          BIGINT REFERENCES services(id) ON DELETE SET NULL,
    service_name        VARCHAR(255) NOT NULL,
    service_price       NUMERIC(10, 2) NOT NULL,
    service_duration    INT NOT NULL
);

-- ============================================================
-- 8. SLOT LOCKS
-- ============================================================
CREATE TABLE slot_locks (
    id                  BIGSERIAL PRIMARY KEY,
    vendor_id           BIGINT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    lock_date           DATE NOT NULL,
    start_time          TIME NOT NULL,
    end_time            TIME NOT NULL,
    locked_by_session   VARCHAR(255) NOT NULL,
    expires_at          TIMESTAMP NOT NULL,
    booking_id          BIGINT REFERENCES bookings(id) ON DELETE CASCADE,
    UNIQUE (vendor_id, lock_date, start_time)
);

-- ============================================================
-- 9. NOTIFICATION LOGS
-- ============================================================
CREATE TABLE notification_logs (
    id                  BIGSERIAL PRIMARY KEY,
    booking_id          BIGINT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    type                notification_type NOT NULL,
    channel             notification_channel NOT NULL,
    recipient           VARCHAR(255) NOT NULL,
    status              notification_status NOT NULL DEFAULT 'PENDING',
    sent_at             TIMESTAMP,
    error_message       TEXT,
    scheduled_at        TIMESTAMP,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_vendors_status        ON vendors(status);
CREATE INDEX idx_vendors_public_slug   ON vendors(public_slug);
CREATE INDEX idx_working_hours_vendor  ON vendor_working_hours(vendor_id);
CREATE INDEX idx_blackout_vendor_date  ON vendor_blackout_dates(vendor_id, blackout_date);
CREATE INDEX idx_services_vendor       ON services(vendor_id);
CREATE INDEX idx_services_active       ON services(vendor_id, is_active);
CREATE INDEX idx_bookings_vendor_date  ON bookings(vendor_id, appointment_date);
CREATE INDEX idx_bookings_phone_date   ON bookings(customer_phone, appointment_date);
CREATE INDEX idx_bookings_booking_ref  ON bookings(booking_ref);
CREATE INDEX idx_bookings_status       ON bookings(status);
CREATE INDEX idx_slot_locks_vendor     ON slot_locks(vendor_id, lock_date);
CREATE INDEX idx_slot_locks_expires    ON slot_locks(expires_at);
CREATE INDEX idx_notif_booking         ON notification_logs(booking_id);
CREATE INDEX idx_notif_scheduled       ON notification_logs(scheduled_at, status);
