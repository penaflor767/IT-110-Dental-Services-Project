<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Service;
use App\Services\AppointmentScheduler;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PublicSiteController extends Controller
{
    public function __construct(private AppointmentScheduler $scheduler) {}

    public function home()
    {
        $services = Service::where('is_active', true)->orderBy('name')->limit(3)->get();

        return view('public.home', compact('services'));
    }

    public function about()
    {
        $gallery = [
            [
                'title' => 'Treatment Room',
                'description' => 'Where your check-ups and procedures take place.',
                'images' => [
                    ['src' => 'images/treatment-room-1.jpg', 'alt' => 'Treatment room with dental chair and work counter', 'caption' => 'Dental chair and work counter'],
                    ['src' => 'images/treatment-room-2.jpg', 'alt' => 'Dental unit with overhead light and instrument tray', 'caption' => 'Dental unit with overhead light'],
                ],
            ],
            [
                'title' => 'Reception & Waiting Area',
                'description' => 'A calm, comfortable space to relax before your visit.',
                'images' => [
                    ['src' => 'images/reception-area.jpg', 'alt' => 'Reception area beside the treatment room', 'caption' => 'Reception area'],
                    ['src' => 'images/waiting-area-1.jpg', 'alt' => 'Waiting area with marble-style wall and window', 'caption' => 'Waiting area'],
                    ['src' => 'images/waiting-area-2.jpg', 'alt' => 'Waiting area with display shelves and seating', 'caption' => 'Seating corner and display shelves'],
                ],
            ],
        ];

        return view('public.about', compact('gallery'));
    }

    public function services()
    {
        $services = Service::where('is_active', true)->orderBy('name')->get();

        return view('public.services', compact('services'));
    }

    public function contact()
    {
        return view('public.contact');
    }

    public function booking(Request $request)
    {
        $data = $request->validate([
            'appointment_date' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:today'],
            'service_ids' => ['nullable', 'array'],
            'service_ids.*' => ['integer', 'distinct', 'exists:services,id'],
            'service' => ['nullable', 'integer', 'exists:services,id'],
        ]);
        $services = Service::where('is_active', true)->orderBy('name')->get();
        $requestedIds = $data['service_ids'] ?? old('service_ids', []);
        if (! $requestedIds && isset($data['service'])) {
            $requestedIds = [$data['service']];
        }
        $selectedIds = array_map('intval', $requestedIds);
        $selectedServices = $services->whereIn('id', $selectedIds);
        $appointmentDate = $data['appointment_date'] ?? old('appointment_date', '');
        $slots = [];

        if (
            ! empty($appointmentDate)
            && $selectedIds
            && $selectedServices->count() === count($selectedIds)
        ) {
            $duration = (int) $selectedServices->sum('duration_minutes');
            $slots = $this->scheduler->availableSlots($appointmentDate, $duration);
        }

        return view('public.booking', [
            'services' => $services,
            'selectedIds' => $selectedIds,
            'selectedServices' => $selectedServices,
            'appointmentDate' => $appointmentDate,
            'slots' => $slots,
        ]);
    }

    public function bookingSuccess(Request $request, string $reference)
    {
        $email = $request->session()->get('booking_email');
        $appointment = $email
            ? $this->trackedAppointment($reference, $email)
            : null;

        return view('public.booking-success', compact('appointment', 'reference'));
    }

    public function track()
    {
        return view('public.track');
    }

    public function lookup(Request $request)
    {
        $data = $request->validate([
            'reference' => ['required', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:255'],
        ]);
        $appointment = $this->trackedAppointment($data['reference'], $data['email']);

        return view('public.track', [
            'appointment' => $appointment,
            'lookup' => $data,
            'error' => $appointment ? null : 'No booking found. Check your reference number and email.',
        ]);
    }

    public function cancel(Request $request)
    {
        $data = $request->validate([
            'reference' => ['required', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:255'],
        ]);
        $appointment = $this->trackedAppointment($data['reference'], $data['email']);

        if (! $appointment) {
            return view('public.track', [
                'lookup' => $data,
                'error' => 'No booking found. Check your reference number and email.',
            ]);
        }
        if (! in_array($appointment->status, ['pending', 'confirmed'], true)) {
            return view('public.track', [
                'appointment' => $appointment,
                'lookup' => $data,
                'error' => 'This appointment can no longer be cancelled online.',
            ]);
        }

        DB::transaction(function () use ($appointment) {
            $oldStatus = $appointment->status;
            $appointment->update(['status' => 'cancelled']);
            $appointment->logs()->create([
                'old_status' => $oldStatus,
                'new_status' => 'cancelled',
                'description' => 'Cancelled by patient.',
            ]);
        });

        return view('public.track', [
            'appointment' => $this->trackedAppointment($data['reference'], $data['email']),
            'lookup' => $data,
            'success' => 'Appointment cancelled successfully.',
        ]);
    }

    public function submitFeedback(Request $request)
    {
        $data = $request->validate([
            'reference' => ['required', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:255'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ]);
        $appointment = $this->trackedAppointment($data['reference'], $data['email']);

        if (! $appointment) {
            return view('public.track', [
                'lookup' => $data,
                'error' => 'No booking found. Check your reference number and email.',
            ]);
        }
        if ($appointment->status !== 'completed') {
            return view('public.track', [
                'appointment' => $appointment,
                'lookup' => $data,
                'error' => 'Feedback is available only after a completed appointment.',
            ]);
        }
        if ($appointment->feedback) {
            return view('public.track', [
                'appointment' => $appointment,
                'lookup' => $data,
                'error' => 'Feedback has already been submitted for this appointment.',
            ]);
        }

        $appointment->feedback()->create([
            'rating' => $data['rating'],
            'comment' => $data['comment'] ?? null,
        ]);

        return view('public.track', [
            'appointment' => $this->trackedAppointment($data['reference'], $data['email']),
            'lookup' => $data,
            'success' => 'Thank you for your feedback.',
        ]);
    }

    private function trackedAppointment(string $reference, string $email): ?Appointment
    {
        return Appointment::with(['services', 'payments', 'feedback', 'logs.user'])
            ->where('booking_reference', $reference)
            ->where('email', strtolower($email))
            ->first();
    }
}
