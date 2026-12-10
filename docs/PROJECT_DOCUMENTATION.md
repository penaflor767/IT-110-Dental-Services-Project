# Dental Booking Frontend – Project Documentation

## 1. Purpose

This project provides the public booking experience and staff administration interface for Jumawan Dental Clinic.

The implementation is a frontend prototype with a local database adapter. It demonstrates the complete user workflow without requiring a server:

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
  -> service API module
  -> localStorage database adapter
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

The appointment stores all selected IDs in `service_ids`; `service_id` remains the first selected service for compatibility with existing single-service records. The booked price stores the sum of selected service prices.

### Booking success

Uses the generated booking reference route parameter and displays confirmation information.

### Tracking

Looks up appointments by reference and normalized email. It can display appointment details, payment records, cancellation controls, and completed-visit feedback.

## 5. Admin modules

### Login

Calls `login(email, password)`, stores the returned account summary, and sends the user to `/admin`.

### Dashboard

Displays:

- appointments for today
- pending appointment count
- paid payment revenue
- average rating
- next pending or confirmed appointments

### Appointment list

Displays joined appointment records sorted with the newest date/time first. Supports patient/reference text search and status filtering.

### Appointment detail

Displays appointment summary, payment status, feedback, status history, allowed status actions, and payment entry controls.
Staff and admins can also reschedule pending or confirmed appointments. The new date and time are checked against clinic hours, past times, and other bookings; the appointment's service and booked price remain unchanged. The change is recorded in appointment history.

### Feedback

Loads feedback records with their attached patient appointment details.

### Services

Creates and edits dental services and toggles active status.

### Users

Lists staff accounts and activates or deactivates accounts. This screen is available only to the admin role.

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

`src/services/api.js` exports all public operations.

### Appointment operations

- `getSlots(date, serviceIds)` calculates available slots using the combined duration of selected services.
- `createAppointment(form)` rechecks availability, assigns the earliest unoccupied slot, calculates the combined price, and creates a pending appointment and audit log.
- `findAppointment(reference, email)` finds and joins one patient booking.
- `getAppointments()` lists joined appointment records.
- `getAppointment(id)` gets one joined appointment record.
- `changeStatus(id, newStatus, userId, description)` validates transitions and writes history.
- `rescheduleAppointment(id, date, startTime, userId)` validates a new available slot, updates the appointment schedule, and writes history.

### Service operations

- `getServices({ activeOnly })` lists all or only active services.
- `saveService(service)` creates or updates a service.

### Payment operations

- `recordPayment(appointmentId, payment, userId)` records a paid payment.

### Feedback operations

- `addFeedback(appointmentId, rating, comment)` adds a rating and comment.
- `getFeedback()` returns feedback with appointment details.

### User operations

- `login(email, password)` validates an active account.
- `getUsers()` lists users without password fields.
- `toggleUser(id)` activates or deactivates an account.

### Dashboard operations

- `getStats()` calculates dashboard totals.

## 8. localStorage schema

The full database is stored in JSON under `dental_db_v1`. Multi-service appointments include a `service_ids` array, while older appointments with only `service_id` are still loaded as a one-service booking:

```text
{
  services: [],
  users: [],
  appointments: [],
  appointment_logs: [],
  payments: [],
  feedback: []
}
```

The session summary is stored under `dental_user`.

The database is initialized when `dental_db_v1` is missing. When loading an existing database, the app also synchronizes the seeded demo accounts' email and password with the current seed while preserving their active/inactive status. Removing the key and refreshing restores all seed data.

## 9. Data relationships

```text
User
  └── changed_by ── AppointmentLog

Service
  └── selected in `Appointment.service_ids`

Appointment
  ├── appointment_id ── AppointmentLog
  ├── appointment_id ── Payment
  └── appointment_id ── Feedback
```

The local helper `attachDetails()` joins service, payments, feedback, and logs onto each appointment result.

The available-slot calculation sums the selected service durations. On the chosen date, the earliest unoccupied slot that can fit the full combined duration is assigned automatically. The price total is calculated from the selected services and frozen when the appointment is created.

## 10. Status model

The status constants and allowed transitions are in `src/utils/constants.js`.

```text
pending -> confirmed -> completed
pending -> cancelled
confirmed -> no_show
confirmed -> cancelled
```

Patient cancellation uses the same `changeStatus` operation and creates an appointment log with a null staff actor.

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

### Add a backend

Replace local `load()`/`save()` implementations with HTTP fetch or an SDK client. Keep table-specific operations and `api.js` exports stable while migrating to avoid changing every page.

Recommended production additions:

- server-side authentication and password hashing
- authorization middleware
- a real relational database
- transactional slot reservation
- API validation and rate limiting
- appointment reminders
- audit logging
- automated tests
- environment-based API configuration
