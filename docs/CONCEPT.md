# Jumawan Dental Clinic – Online Booking System (Concept)

## 1. Purpose
A website where patients of a private dental clinic can book an appointment online
**without creating an account**, and where clinic staff manage appointments,
payments, and patient feedback.

## 2. Users
| Who | Account? | What they do |
|---|---|---|
| Patient | No (guest) | Browse services, book a slot, look up / cancel a booking, leave feedback |
| Staff | Yes (`USERS.role = staff`) | Confirm, complete, or cancel appointments; record payments; read feedback |
| Admin | Yes (`USERS.role = admin`) | Everything staff can do + manage services and user accounts |

> The ERD has no patient account table. Patients are identified by
> `booking_reference` + `email`, stored directly in `APPOINTMENTS`.

## 3. Main flows
1. **Booking** – choose service → choose date → system lists open time slots
   (based on `duration_minutes`, clinic hours, and existing appointments) → enter name,
   email, phone → appointment saved as `pending` with a generated `booking_reference`.
   The price is copied into `service_price_at_booking` so later price changes don't affect it.
2. **Tracking** – patient enters reference + email to view the appointment, cancel it
   (while pending/confirmed), or leave feedback once it is completed.
3. **Staff handling** – `pending → confirmed → completed` (or `cancelled` / `no_show`).
   Every change writes a row to `APPOINTMENT_LOGS`.
4. **Payment** – staff records a payment (cash / gcash / card) for a confirmed or completed appointment.
5. **Feedback** – one rating (1–5) and comment per appointment.

## 4. Business rules
- One dentist chair: two active appointments cannot overlap.
- Booking hours Mon–Sat, 9:00 AM–5:00 PM, 30-minute slot steps. Closed Sundays. (Hours are placeholders; confirm with the clinic and edit `src/utils/constants.js`.)
- `end_time = start_time + service.duration_minutes`.
- Allowed status changes: pending → confirmed/cancelled; confirmed → completed/no_show/cancelled.
- A patient action in the logs has `changed_by = NULL` (guest, no user row).
- Only active services (`is_active = true`) can be booked.

## 5. Pages ↔ ERD tables
| Page | Route | Tables used |
|---|---|---|
| Home | `/` | SERVICES |
| About us | `/about` | – (clinic info + photo gallery) |
| Services | `/services` | SERVICES |
| Contact us | `/contact` | – (clinic info, map, directions) |
| Book | `/book` | SERVICES, APPOINTMENTS, APPOINTMENT_LOGS |
| Booking success | `/booking/success/:ref` | APPOINTMENTS |
| My booking | `/track` | APPOINTMENTS, PAYMENTS, FEEDBACK, APPOINTMENT_LOGS |
| Staff login | `/admin/login` | USERS |
| Dashboard | `/admin` | APPOINTMENTS, PAYMENTS, FEEDBACK |
| Appointments | `/admin/appointments` | APPOINTMENTS, SERVICES |
| Appointment detail | `/admin/appointments/:id` | APPOINTMENTS, APPOINTMENT_LOGS, PAYMENTS, FEEDBACK, USERS |
| Feedback | `/admin/feedback` | FEEDBACK, APPOINTMENTS |
| Services (admin) | `/admin/services` | SERVICES |
| Users (admin) | `/admin/users` | USERS |

## 6. Backend integration

The frontend service modules call the Express API and normalize responses for the page components. PostgreSQL is the source of truth; staff passwords are hashed with bcrypt and protected API requests use JWT bearer tokens.

For local setup, follow the backend and frontend instructions in the repository [README](../README.md).

## 7. About & Contact
- **About** shows the clinic story, three highlights, and the photos in organized sections
  (Treatment Room, Reception & Waiting Area). Clicking a photo opens a viewer with Prev/Next.
- **Contact** shows address, phone numbers, Facebook page, hours, the clinic map, directions
  from Butuan City proper / Cabadbaran City / Bayugan City, and nearby landmarks.
- The ERD has no "messages" table, so Contact has no message form. Add a table (for example
  CONTACT_MESSAGES) if you want one.
