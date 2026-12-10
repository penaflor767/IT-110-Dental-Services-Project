# Jumawan Dental Clinic – Frontend Documentation

A responsive React frontend for patient dental appointment booking and clinic staff administration.

## Table of contents

- [Project overview](#project-overview)
- [Framework and technology stack](#framework-and-technology-stack)
- [Features](#features)
- [Quick start](#quick-start)
- [Application routes](#application-routes)
- [Demo accounts](#demo-accounts)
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

This repository is currently a frontend-only demonstration. It does not connect to an external API or database. [The service layer](./src/services) stores seed and runtime records in the browser with `localStorage`.

## Framework and technology stack

| Area | Technology |
|---|---|
| UI framework | React 19 |
| Rendering | React DOM 19 |
| Routing | React Router DOM 7 |
| Build tool | Vite 8 |
| React integration | `@vitejs/plugin-react` |
| Styling | Tailwind CSS 4 with `@tailwindcss/vite` |
| State management | React Context and component state |
| Data persistence | Browser `localStorage` |
| Language | JavaScript ES modules (JSX) |

There is no backend framework, HTTP database client, authentication service, test framework, or lint script configured in this project.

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
- Staff account activation and deactivation

## Quick start

Requirements:

- A current Node.js LTS release
- npm

```bash
cd dental-booking
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

```bash
npm run build     # create the production bundle in dist/
npm run preview   # preview the production bundle locally
```

To reset demonstration data, remove `dental_db_v1` and `dental_user` from browser `localStorage`, or use the browser developer tools to clear site storage.
If an older saved database contains outdated demo login credentials, the app refreshes the seeded accounts' email and password on load while preserving their active/inactive status.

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

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@jumawandental.com` | `admin123` |
| Staff | `staff@jumawandental.com` | `staff123` |

Demo patient booking:

- Reference: `DNT-DEMO02`
- Email: `juan@example.com`

These accounts are demonstration records stored in seed data. They are not suitable for production security.

## Project structure

```text
dental-booking/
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

`AuthContext` keeps the current staff account in React state and mirrors a non-sensitive account summary in `dental_user` local storage.

The login implementation validates seed or saved user records through [usersApi.js](./src/services/usersApi.js). Protected routes then authorize navigation based on the returned role.

This is demonstration authentication. Credentials, password checks, route guards, and role checks are client-side and must not be treated as security boundaries.

### State and rendering

Pages use React `useState` and `useEffect` to load records asynchronously from the local service API. There is no Redux or separate remote state library.

Shared UI styles are centralized in [ui.js](./src/components/ui.js), and reusable components include:

- `AppointmentSummary`
- `ImageGallery`
- `ProtectedRoute`
- `Stars`
- `StatusBadge`

### Service API

[api.js](./src/services/api.js) is the public service barrel. Pages import operations such as `getAppointments`, `createAppointment`, and `saveService` from this file.

Each table-specific module describes its equivalent ERD operation:

- `appointmentsApi.js`
- `servicesApi.js`
- `paymentsApi.js`
- `feedbackApi.js`
- `usersApi.js`
- `dashboardApi.js`

This structure is designed so a real backend can be added later by replacing local service implementations or adding HTTP calls while preserving page imports.

## Data storage

The browser database is initialized from [seed.js](./src/data/seed.js) and saved as JSON under the `dental_db_v1` local storage key.

The staff session summary uses `dental_user`.

The modeled records include:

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

Clinic name, address, phone numbers, opening hours, slot duration, maps URL, and allowed statuses are defined in [constants.js](./src/utils/constants.js).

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

Before public deployment, replace demonstration authentication and `localStorage` persistence with a real backend and secure session mechanism.

## Development notes

- No ESLint or test scripts are currently defined.
- Run `npm run build` to verify that source modules compile and the production bundle is created.
- Clear `dental_db_v1` when testing seed-data changes.
- Clear `dental_user` when testing authentication changes.
- Appointment records and staff sessions are browser-local and are not synchronized across devices.
- Passwords in seed data are plain-text demonstration values and must be removed before production use.

## Complete documentation

Detailed implementation documentation is available in [PROJECT_DOCUMENTATION.md](./docs/PROJECT_DOCUMENTATION.md).
