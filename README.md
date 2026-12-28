# Jumawan Dental Clinic Appointment and Management System

Laravel web application for clinic appointment scheduling and administration. The active application is Laravel 13 with Blade; `src/` contains the original React frontend for reference and is not loaded by Laravel.

## Academic team

- **Course/section:** BSIT, 3rd Year
- **Group number:** None assigned
- **Team size:** 4

| Member | Assigned module/work | Branch |
|---|---|---|
| Jedrick Buctot | Shared React frontend implementation; individual page split was not recorded | `frontend` |
| Earl Jan Pical Coquilla | Shared React frontend implementation; individual page split was not recorded | `frontend` |
| Nicko James Peñaflor | Services, appointments, feedback, and dashboard backend | `Peñaflor-backend` |
| Peter Paul Manatad | Authentication, users, and middleware backend | `feature/manatad-backend` |

The two frontend members shared one branch and divided presentation responsibilities. Individual page ownership was not supplied. The Laravel Blade conversion and current working-tree changes are in the root application.

## Requirements

- PHP 8.3+, Composer, Node.js/npm, and PHP PDO SQLite extension
- SQLite by default; PostgreSQL can be configured through `.env`

## Local setup (PowerShell)

From the repository root:

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
if (!(Test-Path database\database.sqlite)) { New-Item database\database.sqlite -ItemType File | Out-Null }
npm ci
php artisan migrate --seed
npm run build
```

Run the app:

```powershell
# Terminal 1
php artisan serve

# Terminal 2, for development asset updates
npm run dev
```

Open `http://localhost:8000`. Visitors see the public clinic landing page first and can browse clinic information, book an appointment, and track a booking without creating a staff account. Vite is used for the Laravel CSS and JavaScript bundle, including Tailwind CSS and Chart.js; the Laravel UI does not run React.

### Seeded demo accounts

On a **fresh local database**, the seeder creates `admin@example.test` and `staff@example.test`. Set `BOOTSTRAP_ADMIN_PASSWORD` and `BOOTSTRAP_STAFF_PASSWORD` in your local `.env` before seeding, or leave them blank to have Laravel generate random passwords and print them during `php artisan migrate --seed`. Save generated passwords immediately. The seeder does not replace an existing user's password. Local/testing seeds also create fictional example appointments, payment, and feedback. Do not treat those records as real patients.

## Authentication and authorization

Laravel Breeze provides the staff login and session handling. Sign-in is only for Admin and Staff at `/login`; there is no public account registration or forgot-password flow. The Admin creates and manages staff accounts from the protected Staff accounts page. Public visitors can access the landing, information, booking, tracking, cancellation, and feedback workflows without signing in.

Dashboard, reports, and staff appointment management require sign-in. Only Admin accounts may manage services, staff accounts, and feedback records or delete appointments. Staff can create feedback from a completed appointment. Authorization is enforced by middleware and server-side route protection.

## Modules and routes

| Module | Routes | Capabilities |
|---|---|---|
| Public clinic pages | `/`, `/about`, `/services`, `/contact` | Public landing, clinic information, and service catalog |
| Dashboard | `/dashboard` | Staff-only summary cards, upcoming appointments, Chart.js appointment-status chart |
| Staff appointments | `/appointments` | Staff-only search, pagination, create, view, edit, reschedule, status history, Admin-only delete |
| Services | `/admin/services` | Admin CRUD, detail view, search, active-state filter, pagination |
| Staff accounts | `/users` | Admin CRUD, detail view, search, role/status filters, pagination |
| Feedback | `/feedback` | Admin review, detail, edit, delete; create feedback from a completed appointment |
| Reports | `/reports` | Date-filtered appointment/revenue summary and printable report |
| Patient booking | `/book`, `/track` | Public booking, lookup, cancellation, and feedback workflow; booking reference and email are required to track |

Appointment records relate to one or more services through an Eloquent many-to-many relationship and select services using a multi-select control. Appointment scheduling validates date, time, clinic hours, service duration, and overlapping bookings on the server.

## Stack and project structure

- Laravel 13 / PHP 8.3+
- Laravel Breeze authentication
- Blade, Eloquent ORM, SQLite, migrations, and seeders
- Tailwind CSS 4 and Vite
- Chart.js for the dashboard

```text
app/Http/Controllers/       Request handling, validation, and reports
app/Http/Middleware/        Admin authorization
app/Models/                 Eloquent models and relationships
app/Services/               Appointment scheduling rules
database/migrations/        Schema
database/seeders/           Admin/Staff, catalog, local demo data
resources/views/            Blade pages and shared layouts
resources/css/              Application styles and print styles
resources/js/               Chart, booking calculations, gallery, confirmations
docs/                       ERD, technical notes, screenshots, final paper
```

## Validation and tests

Form requests use Laravel server-side validation with visible errors. Create/update/delete actions show flash messages. All application database reads and writes use Eloquent; migrations define the schema. Admin-only deletion is covered by feature tests.

Run checks:

```powershell
php artisan test
vendor\bin\pint --test
npm run build
composer validate --no-check-publish
```

## Documentation and screenshots

- [Project technical notes](docs/PROJECT_DOCUMENTATION.md)
- [Final project paper (long-bond DOCX)](docs/FINAL_PROJECT_DOCUMENTATION.docx)
- [Database ERD source](docs/database-erd.drawio)
- [Screenshots](docs/screenshots/)

## Repository

GitHub: <https://github.com/penaflor767/IT-110-Dental-Services-Project>

The team branch names above are listed for traceability. The repository's pull-request and merge-to-`main` submission requirement must be completed on GitHub by the team; local file changes do not constitute a merged pull request.
