# 📅 BookEase — Multi-Vendor Appointment Booking Platform

A full-stack SaaS appointment booking platform for clinics, salons, gyms, consultants, and any service-based business. Customers book in seconds with zero friction — no login, no app required.

![Java](https://img.shields.io/badge/Java-21-orange?style=flat-square&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.x-6DB33F?style=flat-square&logo=springboot)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

---

## ✨ Features

### For Customers
- 🔍 Browse vendor services and available slots in real time
- 📱 Book appointments in under 60 seconds — no account needed
- 📲 Instant SMS + Email confirmation with booking reference
- 🔔 Automated reminder notifications before the appointment
- 🔗 Track, view, or cancel bookings via booking reference + phone number
- 📷 Scan vendor QR code to book instantly

### For Vendors
- 🏪 Fully managed business profile with public booking page
- 🗓️ Configure working hours per day and blackout dates
- ⚙️ Create and manage service catalog (price, duration, capacity)
- 📋 View, filter, and manage all bookings
- ✅ Mark bookings as Completed, No-Show, or Cancelled
- 📊 Dashboard with revenue stats, booking trends, and top services
- 🔗 Shareable booking link + downloadable QR code

### For Admins
- 👁️ Platform-wide vendor overview with live stats
- ✅ Approve or reject new vendor registrations with reason
- ⏸️ Stop or restart any active vendor
- 📋 Full vendor detail view including services and working hours
- 🔴 Live pending review badge with auto-refresh

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend Framework | Spring Boot 3.x |
| Language | Java 21 |
| Build Tool | Gradle |
| Database | PostgreSQL 16 |
| DB Migrations | Flyway |
| Security | Spring Security + JWT |
| Notifications | Twilio (SMS + WhatsApp) + Gmail SMTP |
| API Docs | SpringDoc OpenAPI (Swagger) |
| Frontend Framework | React 19 + Vite |
| UI Library | MUI v6 + Tailwind CSS |
| Routing | React Router v7 |
| Server State | TanStack Query v5 + Axios |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| QR Code | qrcode.react |

---

## 📁 Project Structure

```
appointment-booking/
├── backend/                          # Spring Boot application
│   └── src/main/java/com/appointment/booking/
│       ├── config/                   # Security, CORS, Swagger, Async
│       ├── controller/               # REST controllers
│       ├── dto/                      # Request / Response DTOs
│       ├── entity/                   # JPA entities
│       ├── enums/                    # Status enums
│       ├── exception/                # Global exception handler
│       ├── notification/             # Email, SMS, WhatsApp senders
│       ├── repository/               # Spring Data JPA repositories
│       ├── security/                 # JWT filter & utilities
│       └── service/                  # Business logic
│
└── frontend/                         # React application
    └── src/
        ├── api/                      # Axios instances + API calls
        ├── components/               # Reusable UI components
        ├── context/                  # Auth + Booking context
        ├── pages/
        │   ├── public/               # Customer booking pages
        │   ├── vendor/               # Vendor dashboard pages
        │   └── admin/                # Admin dashboard pages
        └── theme/                    # MUI theme config
```

---

## 🗄️ Database Schema

9 tables managed by Flyway migrations:

| Table | Description |
|-------|-------------|
| `admins` | Super admin accounts |
| `vendors` | Vendor business accounts |
| `vendor_working_hours` | Per-day open/close times |
| `vendor_blackout_dates` | Blocked dates (holidays, leave) |
| `services` | Vendor service catalog |
| `bookings` | Customer appointment bookings |
| `booking_services` | Snapshot of services at booking time |
| `slot_locks` | Concurrency locks (1-min TTL) |
| `notification_logs` | All SMS/email/WhatsApp attempts |

---

## 🚀 Getting Started

### Prerequisites

- Java 21
- Node.js 18+
- PostgreSQL 16
- Gradle (or use `./gradlew`)
- Twilio account (for SMS/WhatsApp)
- Gmail account with App Password (for email)

---

### 1. Database Setup

Create the database in PostgreSQL:

```sql
CREATE DATABASE appointment_booking;
```

Flyway will automatically run all migrations on first startup.

**Default admin credentials** (seeded by `V2__seed_admin.sql`):
```
Email:    admin@appointmentapp.com
Password: Admin@1234
```

---

### 2. Backend Setup

```bash
cd backend
```

Edit `src/main/resources/application.yml` and fill in your values:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/appointment_booking
    username: postgres
    password: YOUR_DB_PASSWORD

app:
  jwt:
    secret: YOUR_JWT_SECRET        # openssl rand -base64 32
    expiration-ms: 86400000        # 24 hours

  twilio:
    account-sid: ACxxxxxxxxxxxxxxxx
    auth-token: your_auth_token
    from-phone: +1xxxxxxxxxx
    whatsapp-from: whatsapp:+14155238886

  notification:
    email-from: yourname@gmail.com
    email-from-name: BookEase

  cors:
    allowed-origins:
      - http://localhost:3000

  mail:
    username: yourname@gmail.com
    password: YOUR_GMAIL_APP_PASSWORD
```

Run the backend:

```bash
./gradlew bootRun
```

Backend starts at **http://localhost:8080**

Swagger UI available at: **http://localhost:8080/swagger-ui.html**

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend starts at **http://localhost:3000**

The Vite dev server proxies all `/api/*` requests to `http://localhost:8080` automatically — no extra configuration needed during development.

---

## 🌐 Application Routes

### Public (no login required)
| URL | Description |
|-----|-------------|
| `/book/:slug` | Customer booking page for a vendor |
| `/track` | Track or cancel a booking by reference + phone |

### Vendor Portal
| URL | Description |
|-----|-------------|
| `/vendor/register` | New vendor registration |
| `/vendor/login` | Vendor sign in |
| `/vendor/dashboard` | Stats, charts, today's summary |
| `/vendor/bookings` | Manage all bookings with filters |
| `/vendor/services` | Service catalog CRUD |
| `/vendor/profile` | Business info + blackout dates |
| `/vendor/qr-code` | QR code + shareable booking link |

### Admin Portal
| URL | Description |
|-----|-------------|
| `/admin/login` | Admin sign in |
| `/admin/dashboard` | Platform-wide overview |
| `/admin/vendors` | All vendors with search + actions |
| `/admin/vendors/pending` | Approval queue (auto-refreshes) |
| `/admin/vendors/:id` | Full vendor detail + actions |

---

## 📡 API Reference

Full Swagger docs available at `/swagger-ui.html` when the backend is running. Import `/v3/api-docs` into Postman to generate a complete collection automatically.

### Auth
```
POST /api/auth/vendor/register
POST /api/auth/vendor/login
POST /api/auth/admin/login
```

### Public (no auth)
```
GET  /api/public/vendors/:slug
GET  /api/public/vendors/:slug/services
GET  /api/public/vendors/:slug/slots?date=&serviceIds=
POST /api/public/vendors/:slug/bookings
GET  /api/public/bookings/validate?ref=
GET  /api/public/bookings/track?ref=&phone=
POST /api/public/bookings/cancel?ref=&phone=
```

### Vendor (Bearer token)
```
GET  /api/vendor/profile
PUT  /api/vendor/profile
PUT  /api/vendor/working-hours
GET  /api/vendor/services
POST /api/vendor/services
PUT  /api/vendor/services/:id
GET  /api/vendor/bookings
GET  /api/vendor/bookings/today
PATCH /api/vendor/bookings/:id/complete
PATCH /api/vendor/bookings/:id/no-show
PATCH /api/vendor/bookings/:id/cancel
GET  /api/vendor/dashboard
```

### Admin (Bearer token)
```
GET  /api/admin/vendors
GET  /api/admin/vendors/:id
POST /api/admin/vendors/:id/approve
POST /api/admin/vendors/:id/stop
POST /api/admin/vendors/:id/start
```

---

## ⚙️ Key Configuration Reference

| Setting | File | Default |
|---------|------|---------|
| DB password | `application.yml` | — |
| JWT secret | `application.yml` | Change before deploying |
| JWT expiry | `application.yml` | `86400000` (24h) |
| Gmail App Password | `application.yml` | — |
| Twilio credentials | `application.yml` | — |
| CORS allowed origins | `application.yml` | `http://localhost:3000` |
| Admin seed email | `V2__seed_admin.sql` | `admin@appointmentapp.com` |
| Admin seed password | `V2__seed_admin.sql` | `Admin@1234` |
| Max bookings per phone/day | `BookingService.java` | `2` |
| Cancellation cutoff | `BookingService.java` | `15 minutes` |
| Slot lock TTL | `SlotLockService.java` | `60 seconds` |
| Reminder timing | Per vendor profile | `30 minutes` |
| Currency symbol | `NotificationTemplates.java` | `₹` |

---

## 🔒 Business Rules

- **No customer accounts** — zero-friction booking via phone number only
- **Dynamic slot generation** — no slots table; calculated at runtime from working hours
- **Snapshot pattern** — `booking_services` stores service price/duration at time of booking, preserving historical accuracy
- **Concurrency safe** — `slot_locks` table with DB unique constraint prevents double-booking
- **Max 2 bookings** per phone number per vendor per day (configurable)
- **Cancellation cutoff** — customers can only cancel more than 15 minutes before appointment
- **Re-booking warning** — system warns if same service is booked twice on the same day
- **Soft deletes** — services are deactivated (`is_active = false`), not deleted
- **Async notifications** — all SMS/email/WhatsApp notifications are non-blocking; every attempt is logged
- **Idempotency** — bookings support idempotency keys to prevent duplicate submissions

---

## 🔔 Notifications

Three channels supported, all configurable per vendor:

| Channel | Provider | Trigger |
|---------|----------|---------|
| SMS | Twilio | Booking confirmed, reminder, cancellation |
| Email | Gmail SMTP | Booking confirmed, reminder, cancellation |
| WhatsApp | Twilio | Booking confirmed, reminder, cancellation |

All notification attempts are logged to `notification_logs` with status (`SENT` / `FAILED`) for debugging.

---

## 🛡️ Security

- Stateless JWT authentication — no sessions
- Passwords hashed with BCrypt
- Role-based access control (`ROLE_VENDOR`, `ROLE_ADMIN`)
- CORS configured via Spring Security (not just `@CrossOrigin`)
- Preflight `OPTIONS` requests handled before JWT filter
- Public booking endpoints require no authentication

---

## 🚢 Production Deployment Notes

1. Set `VITE_API_BASE_URL=https://your-backend-domain.com/api` in your frontend environment
2. Add your production frontend URL to `app.cors.allowed-origins` in `application.yml`
3. Generate a strong JWT secret: `openssl rand -base64 32`
4. Change the default admin password in `V2__seed_admin.sql` before first run
5. Set `spring.jpa.show-sql=false` in production
6. Consider using environment variables or a secrets manager for sensitive config values

---

## 📄 License

This project is licensed under the MIT License.
