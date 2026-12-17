# IT-110 Dental Services Project

A React frontend and Express/Prisma backend for patient booking and clinic administration.

## Table of contents

- [Project overview](#project-overview)
- [Framework and technology stack](#framework-and-technology-stack)
- [Features](#features)
- [Quick start](#quick-start)
- [Application routes](#application-routes)
- [Initial administrator](#initial-administrator)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Data storage](#data-storage)
- [Configuration](#configuration)
- [Build and deployment](#build-and-deployment)
- [Development notes](#development-notes)
- [Complete documentation](#complete-documentation)

## Project overview

The application has two areas:

- **Public patient area:** view clinic information and services, create appointments, track bookings, cancel eligible appointments, and submit feedback.
- **Admin/staff area:** review the dashboard, manage appointments and payments, update appointment statuses, manage service options, and manage staff accounts.

The frontend communicates with the API in [`backend/`](./backend). PostgreSQL stores clinic records; the browser stores only the signed-in user summary and JWT.

## Framework and technology stack

| Area | Technology |
|---|---|
| UI framework | React 19 |
| Rendering | React DOM 19 |
| Routing | React Router DOM 7 |
| Build tool | Vite 8 |
| React integration | `@vitejs/plugin-react` |
| Styling | Tailwind CSS 4 with `@tailwindcss/vite` |
| API | Express 5 |
| Database access | Prisma 7 and PostgreSQL |
| Authentication | JWT and bcrypt |
| State management | React Context and component state |
| Language | JavaScript (CommonJS backend, ES modules/JSX frontend) |

## Features

### Public features

- Home, About, Services, and Contact pages
- Active dental service listings with prices and durations
- Appointment booking with multiple services in one procedure
- Automatic assignment of the earliest unoccupied time that fits the combined service duration
- Prevention of overlapping, unavailable, past, and Sunday appointments
- Booking reference generation
- Booking lookup with reference and email
- Patient cancellation for pending or confirmed appointments
- Feedback submission after a completed visit
- Clinic map link and local clinic photo gallery

### Admin features

- Staff/admin login
- Role-protected administration routes
- Dashboard totals for today's appointments, pending appointments, paid revenue, and average feedback rating
- Appointment search and status filtering
- Appointment detail views
- Staff/admin rescheduling for pending and confirmed appointments, with availability checks and history
- Allowed status transitions and status history
- Cash, GCash, and card payment recording
- Dental service create, edit, activate, and deactivate operations
- Staff/admin account creation, activation, and deactivation

## Quick start

Requirements:

- A current Node.js LTS release
- npm
- PostgreSQL

Configure and start the backend in one terminal:

```bash
cd backend
```

Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell), then set `DATABASE_URL`, `JWT_SECRET`, and the bootstrap administrator values. Use a unique random JWT secret and a strong administrator password.

```bash
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Start the frontend in a second terminal:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.
Vite proxies `/api` requests to the backend at `http://localhost:5000`.

```bash
npm run build     # create the production bundle in dist/
npm run preview   # preview the production bundle locally
```

For production, set `VITE_API_BASE_URL` to the public API base URL and configure the backend `CORS_ORIGIN` to the deployed frontend origin.

## Application routes

### Public routes

| Route | Page |
|---|---|
| `/` | Home |
| `/about` | About clinic and photo gallery |
| `/services` | Dental service catalog |
| `/contact` | Contact information and clinic map |
| `/book` | Appointment booking |
| `/booking/success/:reference` | Booking confirmation |
| `/track` | Find, view, cancel, or rate a booking |

The booking form accepts an optional preselected service query parameter, for example `/book?service=2`; patients can add more services before booking.

### Protected admin routes

| Route | Access | Page |
|---|---|---|
| `/admin/login` | Public | Staff login |
| `/admin` | Authenticated | Dashboard |
| `/admin/appointments` | Authenticated | Appointment list |
| `/admin/appointments/:id` | Authenticated | Appointment detail |
| `/admin/feedback` | Authenticated | Patient feedback |
| `/admin/services` | Admin only | Service management |
| `/admin/users` | Admin only | User management |

### Route protection

[ProtectedRoute](./src/components/ProtectedRoute.jsx) redirects unauthenticated users to `/admin/login`. If an authenticated user lacks a required role, the route redirects to `/admin`.

## Initial administrator

`npm run db:seed` creates the initial administrator using `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, and `BOOTSTRAP_ADMIN_PASSWORD` from `backend/.env`, and adds the default service catalog. It does not overwrite an existing administrator password. Use the Users page to create staff accounts.

## Project structure

```text
dental-booking/
├── backend/
│   ├── prisma/
│   └── src/
├── docs/
│   ├── Dental_appointment_erd.drawio
│   └── PROJECT_DOCUMENTATION.md
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
│   ├── assets/images/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── layouts/
│   ├── modules/
│   │   ├── admin/
│   │   │   ├── appointments/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── feedback/
│   │   │   ├── services/
│   │   │   └── users/
│   │   └── public/
│   │       ├── about/
│   │       ├── booking/
│   │       ├── contact/
│   │       ├── home/
│   │       └── services/
│   ├── services/
│   └── utils/
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Architecture

### Entry and routing

`src/main.jsx` mounts React, wraps the application with `BrowserRouter` and `AuthProvider`, and imports global Tailwind styles.

`src/App.jsx` defines public and admin route groups. Public routes share `PublicLayout`; authenticated routes share `AdminLayout`.

### Layouts

- `PublicLayout` provides the patient navigation, clinic footer, and route outlet.
- `AdminLayout` provides the staff sidebar, account identity, role-based navigation, and route outlet.

### Authentication

`AuthContext` keeps the current staff account in React state and stores the account summary and JWT in browser storage. The API verifies authorization server-side; frontend route guards are only a navigation convenience.

Login uses the backend auth endpoint. Password hashing, token verification, and role checks run on the server.

### State and rendering

Pages use React `useState` and `useEffect` to load records asynchronously from the API.

Shared UI styles are centralized in [ui.js](./src/components/ui.js), and reusable components include:

- `AppointmentSummary`
- `ImageGallery`
- `ProtectedRoute`
- `Stars`
- `StatusBadge`

### Service API

[api.js](./src/services/api.js) is the public service barrel. It exports HTTP clients for appointments, services, payments, feedback, users, and dashboard data. [apiClient.js](./src/services/apiClient.js) applies the API base URL, JWT, and error handling; [normalizers.js](./src/services/normalizers.js) maps backend responses to the frontend's existing field shapes.

Each module corresponds to a backend API area:

- `appointmentsApi.js`
- `servicesApi.js`
- `paymentsApi.js`
- `feedbackApi.js`
- `usersApi.js`
- `dashboardApi.js`

The backend exposes these endpoints under `/api`; protected endpoints require a bearer token and role authorization.

## Data storage

PostgreSQL is the source of truth. Prisma schema and migrations live under [`backend/prisma/`](./backend/prisma). The browser keeps only the authentication token and a non-sensitive user summary.

The database records include:

| Record | Key fields |
|---|---|
| Services | ID, name, price, duration, active status |
| Users | ID, name, email, password, role, account status |
| Appointments | ID, reference, patient details, selected services, date, time, status, total booked price |
| Appointment logs | Appointment, old status, new status, actor, note, timestamp |
| Payments | Appointment, amount, method, paid status, recorder, timestamp |
| Feedback | Appointment, rating, comment |

The total price and duration are calculated from all selected services when booking. The total price is frozen on booking; later service-catalog price changes do not alter `service_price_at_booking`.

## Booking rules

Clinic hours are configured from 9:00 AM to 5:00 PM in 30-minute slot increments.

- Sundays are closed.
- The clinic does not accept past dates.
- Today's past start times are unavailable.
- All selected services must fit together before clinic closing.
- Existing appointments prevent overlapping slots.
- Cancelled appointments do not occupy a time slot.
- On the selected date, the earliest available time that fits the combined service duration is assigned automatically.
- Newly created appointments begin with `pending` status.

Appointment status transitions:

| Current status | Allowed next status |
|---|---|
| `pending` | `confirmed`, `cancelled` |
| `confirmed` | `completed`, `no_show`, `cancelled` |
| `completed` | None |
| `cancelled` | None |
| `no_show` | None |

## Payment and feedback rules

- Payments can be recorded only for `confirmed` or `completed` appointments.
- Once a paid payment exists for an appointment, another payment cannot be recorded through the detail page.
- Supported methods are cash, GCash, and card.
- Patient feedback can be submitted only for completed appointments.
- Each appointment accepts at most one feedback record.

## Configuration

Clinic name, address, phone numbers, opening hours, slot duration, maps URL, and frontend status labels are defined in [constants.js](./src/utils/constants.js). Backend availability and status transitions are validated by the API.

Clinic photos and captions are defined in [gallery.js](./src/data/gallery.js). Images are stored in [src/assets/images](./src/assets/images).

Formatting helpers for Philippine peso values, dates, and 12-hour times are in [format.js](./src/utils/format.js).

For most clinic branding updates, edit `constants.js`, `gallery.js`, and `src/assets/images/logo.png` rather than changing individual pages.

## Build and deployment

Build the project:

```bash
npm run build
```

The Vite production bundle is written to `dist/`.

This project uses browser routing. Static hosts must rewrite unknown paths such as `/admin/appointments/1` to `index.html`, or direct navigation to nested routes may return a host-level 404.

Example Vite preview:

```bash
npm run preview
```

Set `VITE_API_BASE_URL` and `CORS_ORIGIN` for the deployment. Ensure PostgreSQL backups and secrets are managed outside source control.

## Development notes

- No ESLint or test scripts are currently defined.
- Run `npm run build` to verify that source modules compile and the production bundle is created.
- Configure and migrate the backend database before starting the API.
- The seed command is idempotent and only creates missing initial records.
- Backend environment files are ignored by Git; do not commit real credentials.

## Complete documentation

Detailed implementation documentation is available in [PROJECT_DOCUMENTATION.md](./docs/PROJECT_DOCUMENTATION.md).
