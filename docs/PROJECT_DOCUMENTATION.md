# Technical Project Documentation

## Project and team

**System:** Jumawan Dental Clinic Appointment and Management System<br>
**Course:** BSIT, 3rd Year<br>
**Group number:** None assigned
**Team size:** Four

| Member | Work assignment | Branch |
|---|---|---|
| Jedrick Buctot | Shared React frontend; individual page split not recorded | `frontend` |
| Earl Jan Pical Coquilla | Shared React frontend; individual page split not recorded | `frontend` |
| Nicko James Peñaflor | Services, appointments, feedback, and dashboard backend | `Peñaflor-backend` |
| Peter Paul Manatad | Authentication, users, and middleware backend | `feature/manatad-backend` |

The original React source remains in `src/` for comparison. The running application is the Laravel implementation in the repository root.

## Architecture and request flow

```text
Browser
  -> routes/web.php and Breeze auth routes
  -> session auth middleware
  -> admin role middleware for restricted operations
  -> controller validation and business rules
  -> Eloquent models and relationships
  -> configured database
  -> Blade response and flash/error messages
```

Laravel Breeze supplies staff sign-in and session handling. There is no public registration or password-reset flow: Admin users create and manage Staff accounts. Inactive users are rejected during login. The landing page, clinic information, appointment booking, booking lookup/cancellation, and patient feedback workflows are public; dashboard, reports, staff appointment operations, and administration require authentication.

Only Admin users can access service and staff-account management, review/edit/delete feedback, and delete appointments. Staff users can manage appointments and create feedback for completed visits. Middleware and server-side authorization protect the routes independently of the visible navigation.

## Laravel layers

| Layer | Location | Responsibility |
|---|---|---|
| Routes | `routes/web.php`, `routes/auth.php` | Authenticated application and Breeze auth endpoints |
| Controllers | `app/Http/Controllers/` | Request validation, Eloquent workflows, report calculations |
| Middleware | `app/Http/Middleware/EnsureUserIsAdmin.php` | Admin-only authorization |
| Models | `app/Models/` | Casts, soft deletion, and Eloquent relationships |
| Scheduling service | `app/Services/AppointmentScheduler.php` | Clinic hours, slot availability, duration, and overlap rules |
| Migrations | `database/migrations/` | Users, services, appointments, pivot, payment, feedback, and history schema |
| Seeders | `database/seeders/` | Demo Admin/Staff, nine services, and fictional local/testing records |
| Views | `resources/views/` | Shared Blade layouts, CRUD pages, dashboard, reports, and auth screens |

Database interactions are implemented with Eloquent models/relationships. Schema changes are expressed through Laravel migrations.

## Data model

- **User:** name, unique email, hashed password, role, status, soft-delete timestamp.
- **Service:** name, price, duration, active state, soft-delete timestamp.
- **Appointment:** unique booking reference, patient contact, date/time, status, creating user.
- **AppointmentService:** many-to-many link with price and duration snapshots from booking time.
- **AppointmentLog:** status/schedule history and optional staff actor.
- **Payment:** appointment, amount, payment method/status, timestamp, recording staff user.
- **Feedback:** one rating/comment per appointment.

The editable [database ERD](database-erd.drawio) and the image export [database-erd.png](database-erd.png) document keys and relationships.

## Modules

### Services

Admin service catalog includes list, search, active-state filter, pagination, detail, create, edit, and soft delete. Price must be positive, duration must be in allowed bounds and 30-minute increments, and names are unique among non-deleted services.

### Appointments

Appointment management includes search, status filtering, pagination, list/detail, create/edit, schedule changes, status transitions, and Admin-only deletion. Service selection is a multi-select that preserves the application's multi-service booking behavior. Eloquent stores service price/duration snapshots.

Server-side scheduling validates required patient details, selected active services, appointment date/time, clinic hours, Sunday closure, service length, past dates, and conflicting pending/confirmed bookings. Appointment creation and changes are stored with history.

### Authentication, users, and roles

Staff use the Breeze sign-in and logout flow. Public registration and password reset are not exposed. Admin account CRUD supports list/search/role/status filters, detail, create, edit, and soft delete. Inactive accounts cannot authenticate; users cannot delete their own active session account.

### Feedback and payments

Feedback can be created once an appointment is completed. Admins can search and filter the review list, view details, edit, and delete feedback. Payments are recorded against an appointment and are included in revenue summaries and reports.

### Dashboard and reports

Dashboard cards summarize today's and pending appointments, paid revenue, and feedback rating. A Chart.js bar chart compares appointment totals by status. The date-filtered Reports page shows appointment and paid-revenue totals, supports printing, and hides interactive controls in print layout. The report module is included for this four-member team.

## Validation and JavaScript

Laravel validation returns field and form errors while preserving safe form input. Successful create/update/delete actions return visible session flash notices. Client-side JavaScript provides live appointment total/duration calculation, Chart.js dashboard rendering, gallery controls, delete confirmation, and report printing. Server-side validation remains authoritative.

## Seed data and setup

After copying `.env.example` to `.env`, generating the app key, creating the SQLite file if needed, and installing Composer/npm dependencies, run:

```powershell
php artisan migrate --seed
npm run build
php artisan serve
```

The example environment creates `admin@example.test` and `staff@example.test` on a fresh database. Set `BOOTSTRAP_ADMIN_PASSWORD` and `BOOTSTRAP_STAFF_PASSWORD` in the local `.env` before seeding, or leave them blank to generate random passwords printed by `php artisan migrate --seed`; save those generated passwords immediately. Existing seeded passwords are not reset by rerunning the seeder. Local/testing environments receive two fictional appointments, a payment, and feedback in addition to nine services and two accounts. No real patient records are seeded.

## Testing and verification

The feature suite covers staff login and inactive-user rejection, public landing/booking access, protection of staff and Admin routes, absence of public registration/password-reset endpoints, service and appointment CRUD, appointment conflict validation, feedback creation/management, demo seeder idempotence, dashboard chart rendering, and reports. Run:

```powershell
php artisan test
vendor\bin\pint --test
npm run build
composer validate --no-check-publish
```

See [screenshots](screenshots/) for captured application pages and [the final paper](FINAL_PROJECT_DOCUMENTATION.docx) for the long-bond presentation documentation.
