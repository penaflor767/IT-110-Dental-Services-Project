# Dental Booking – Project Documentation

## 1. Purpose

This project provides the public booking experience and staff administration interface for Jumawan Dental Clinic, backed by an Express API and PostgreSQL database.

The application supports the complete user workflow:

1. A patient selects one or more services and a date.
2. The app totals the service durations and assigns the earliest available time that fits the full visit.
3. The appointment is stored with a generated booking reference.
4. The patient finds the appointment using the reference and email.
5. Staff authenticate and manage the appointment.
6. Staff record status changes and optional payment information.
7. Completed patients can submit rating and comment feedback.

## 2. Technology stack

| Package | Installed range | Purpose |
|---|---|---|
| `react` | `^19.3.1` | Component-based UI |
| `react-dom` | `^19.3.1` | Browser rendering |
| `react-router-dom` | `^7.18.7` | Browser routing and layouts |
| `vite` | `^8.4.1` | Development server and bundler |
| `@vitejs/plugin-react` | `^6.3.1` | JSX/Fast Refresh integration |
| `tailwindcss` | `^4.3.5` | Utility-first CSS |
| `@tailwindcss/vite` | `^4.3.5` | Tailwind integration for Vite |
| Express | `^5.3.0` | Backend HTTP API |
| Prisma | `^7.10.1` | PostgreSQL data access and migrations |
| `jsonwebtoken` | `^9.0.3` | Staff bearer-token authentication |
| `bcryptjs` | `^3.0.3` | Password hashing |

## 3. Runtime architecture

```text
browser
  -> index.html
  -> src/main.jsx
  -> BrowserRouter
  -> AuthProvider
  -> src/App.jsx
  -> PublicLayout or ProtectedRoute/AdminLayout
  -> feature page
  -> HTTP API client
  -> Express route/controller/service
  -> Prisma PostgreSQL adapter
  -> PostgreSQL
```

Vite serves `src/main.jsx`, which obtains `#root` from `index.html` and renders the application.

React Router owns URL navigation. Nested routes render feature pages through `Outlet` in the public or admin layout.

## 4. Public modules

### Home

Displays clinic-oriented content and entry points for services and booking.

### About

Displays clinic information and a photo gallery.

### Services

Loads active services and provides links to the booking page with a service preselected.

### Contact

Displays clinic phone numbers, address, office hours, and a Google Maps search link.

### Booking

Loads active services and allows selecting multiple services. It previews the earliest available time that fits their combined duration. On submission, the service layer rechecks availability, assigns the earliest unoccupied time, and navigates to the confirmation route.

The backend persists selected services in appointment-service rows. The frontend normalizer exposes `service_ids` and keeps `service_id` as the first selected service for page compatibility. The booked price is calculated from the saved service prices.

### Booking success

Uses the generated booking reference route parameter and displays confirmation information.

### Tracking

Looks up appointments by reference and normalized email. It can display appointment details, payment records, cancellation controls, and completed-visit feedback.

## 5. Admin modules

### Login

Calls `login(email, password)`, stores the returned account summary and JWT, and sends the user to `/admin`.

### Dashboard

Displays:

- appointments for today
- pending appointment count
- paid payment revenue
- average rating
- next pending or confirmed appointments

### Appointment list

Displays joined appointment records in chronological order. Supports patient/reference text search and status filtering.

### Appointment detail

Displays appointment summary, payment status, feedback, status history, allowed status actions, and payment entry controls.
Staff and admins can also reschedule pending or confirmed appointments. The new date and time are checked against clinic hours, past times, and other bookings; the appointment's service and booked price remain unchanged. The change is recorded in appointment history.

### Feedback

Loads feedback records with their attached patient appointment details.

### Services

Creates and edits dental services and toggles active status.

### Users

Lists accounts, creates staff/admin accounts, and activates or deactivates accounts. This screen is available only to the admin role.

## 6. Component responsibilities

| Component | Responsibility |
|---|---|
| `PublicLayout` | Public navbar, footer, clinic identity |
| `AdminLayout` | Staff sidebar and authenticated page shell |
| `ProtectedRoute` | Authentication and role guard |
| `AuthContext` | In-memory and persisted staff session summary |
| `AppointmentSummary` | Patient, selected services, date, time, total price, and status presentation |
| `StatusBadge` | Status label styling |
| `Stars` | Numeric rating presentation |
| `ImageGallery` | Clinic image presentation |
| `ui.js` | Shared Tailwind class presets |

## 7. Service API

`src/services/api.js` exports the frontend HTTP operations. `apiClient.js` applies the configured API base URL and JWT; `normalizers.js` adapts backend camelCase fields to the page-level snake_case shape.

### Appointment operations

- `getSlots(date, serviceIds)` gets available slots based on the combined duration and existing reservations.
- `createAppointment(form)` rechecks availability and books the earliest available slot returned by the API.
- `findAppointment(reference, email)` finds a patient booking.
- `cancelAppointment(reference, email)` cancels only a matching pending/confirmed booking.
- `getAppointments()` lists joined appointment records.
- `getAppointment(id)` gets one joined appointment record.
- `changeStatus(id, newStatus, userId, description)` validates transitions and writes history.
- `rescheduleAppointment(id, date, startTime)` validates availability and writes schedule/status history.

### Service operations

- `getServices({ activeOnly })` lists active services publicly or all services for an administrator.
- `saveService(service)` creates or updates a service.

### Payment operations

- `recordPayment(appointmentId, payment, userId)` records a paid payment.

### Feedback operations

- `addFeedback(reference, email, rating, comment)` verifies booking ownership before adding a rating and comment.
- `getFeedback()` returns feedback with appointment details.

### User operations

- `login(email, password)` validates an active account.
- `getUsers()` lists users without password fields.
- `createUser(user)` adds an administrator/staff account.
- `toggleUser(id, currentStatus)` activates or deactivates an account.

### Dashboard operations

- `getStats()` calculates dashboard totals.
- `getUpcomingAppointments()` loads the upcoming appointment list.

## 8. Backend data

PostgreSQL is the source of truth. The Prisma models and migrations are in `backend/prisma/`. Browser storage holds only the signed-in user summary and JWT.

## 9. Data relationships

```text
User
  └── changed_by ── AppointmentLog

Service
  └── selected through an `AppointmentService` row

Appointment
  ├── appointment_id ── AppointmentLog
  ├── appointment_id ── Payment
  └── appointment_id ── Feedback
```

The backend joins services, payments, feedback, and logs onto appointment responses. Availability sums selected service durations; booking and rescheduling re-check conflicts transactionally. Service prices are frozen in appointment-service rows at booking time.

## 10. Status model

The status constants and allowed transitions are in `src/utils/constants.js`.

```text
pending -> confirmed -> completed
pending -> cancelled
confirmed -> no_show
confirmed -> cancelled
```

Patient cancellation requires the booking reference and matching email, and creates an appointment log with a null staff actor.

## 11. Error handling

- Missing login credentials return an authentication error.
- Invalid status transitions throw an error before the database is saved.
- A booking is rejected if the selected services cannot fit in an available slot on the chosen date.
- Duplicate feedback records are rejected.
- Patient lookup returns `null` if reference/email do not match.

These errors are generally displayed inline or by the browser confirmation mechanism. They are not sent to a logging or monitoring provider.

## 12. Styling

Tailwind CSS 4 is enabled through the Vite plugin.

`src/index.css` imports Tailwind. Pages use utility classes directly. Shared repeated class combinations are maintained in `src/components/ui.js`.

The interface uses teal as the primary brand color, neutral slate surfaces, and red for destructive actions.

## 13. Formatting

`src/utils/format.js` provides:

- Philippine peso currency formatting
- time conversion between `"HH:mm"` strings and minutes
- 12-hour time labels
- Philippine locale date labels
- current date and ISO timestamp helpers

## 14. Assets

`src/assets/images` contains the clinic logo, clinic map, reception images, treatment rooms, and waiting-area images.

The gallery list and labels are configured in `src/data/gallery.js`.

## 15. Adding or migrating features

### Add a route

1. Create a feature page under `src/modules/public` or `src/modules/admin`.
2. Add the page import and route to `src/App.jsx`.
3. Add a navigation link to `PublicLayout` or `AdminLayout` if needed.
4. Add the protected route guard for staff-only pages.

### Add a service operation

1. Implement the operation in the appropriate `src/services/*Api.js` module.
2. Export it through `src/services/api.js`.
3. Import it in the page that needs it.
4. Keep async behavior and display/loading/error states consistent with existing pages.

### Configure the backend

Copy `backend/.env.example` to `backend/.env`, set the PostgreSQL URL and strong JWT/bootstrap-admin secrets, then run:

```bash
cd backend
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

In another terminal, run `npm ci` and `npm run dev` from the repository root. Vite proxies `/api` to `http://localhost:5000`; set `VITE_API_BASE_URL` and `CORS_ORIGIN` for deployment.
