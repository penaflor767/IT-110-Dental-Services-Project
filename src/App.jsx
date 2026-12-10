// This file defines every webpage route and decides which layout is used.
// Public routes are available to everyone; /admin routes require authentication.
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// Layouts
import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";

// Public modules (patients, no login)
import HomePage from "./modules/public/home/HomePage";
import AboutPage from "./modules/public/about/AboutPage";
import ServicesPage from "./modules/public/services/ServicesPage";
import ContactPage from "./modules/public/contact/ContactPage";
import BookingPage from "./modules/public/booking/BookingPage";
import BookingSuccessPage from "./modules/public/booking/BookingSuccessPage";
import TrackPage from "./modules/public/booking/TrackPage";

// Admin modules (staff / admin, login required)
import LoginPage from "./modules/admin/auth/LoginPage";
import DashboardPage from "./modules/admin/dashboard/DashboardPage";
import AppointmentsPage from "./modules/admin/appointments/AppointmentsPage";
import AppointmentDetailPage from "./modules/admin/appointments/AppointmentDetailPage";
import FeedbackPage from "./modules/admin/feedback/FeedbackPage";
import ServicesAdminPage from "./modules/admin/services/ServicesAdminPage";
import UsersPage from "./modules/admin/users/UsersPage";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/booking/success/:reference" element={<BookingSuccessPage />} />
        <Route path="/track" element={<TrackPage />} />
      </Route>

      <Route path="/admin/login" element={<LoginPage />} />
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="appointments/:id" element={<AppointmentDetailPage />} />
        <Route path="feedback" element={<FeedbackPage />} />
        <Route path="services" element={<ProtectedRoute roles={["admin"]}><ServicesAdminPage /></ProtectedRoute>} />
        <Route path="users" element={<ProtectedRoute roles={["admin"]}><UsersPage /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}
