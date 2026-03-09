-- ============================================================
--  V2__seed_admin.sql
--  Creates the default super admin account.
--  Password: Admin@1234  (BCrypt hashed)
--  IMPORTANT: Change this password immediately after first login!
-- ============================================================

INSERT INTO admins (email, password_hash, full_name, created_at, updated_at)
VALUES (
    'admin@appointmentapp.com',
    '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.',
    'Super Admin',
    NOW(),
    NOW()
);
