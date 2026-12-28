<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Service;
use App\Services\AppointmentScheduler;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AppointmentController extends Controller
{
    public function __construct(private AppointmentScheduler $scheduler) {}

    public function index(Request $request)
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', Rule::in(['pending', 'confirmed', 'completed', 'cancelled', 'no_show'])],
        ]);
        $appointments = Appointment::with('services')
            ->when($data['q'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $query) use ($search) {
                    $query->where('patient_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('booking_reference', 'like', "%{$search}%");
                });
            })
            ->when($data['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status))
            ->orderByDesc('appointment_date')
            ->orderByDesc('start_time')
            ->paginate(15)
            ->withQueryString();

        return view('appointments.index', compact('appointments'));
    }

    public function create()
    {
        $services = Service::where('is_active', true)->orderBy('name')->get();

        return view('appointments.create', compact('services'));
    }

    public function store(Request $request)
    {
        return $this->createAppointment($request, false);
    }

    public function storePublic(Request $request)
    {
        return $this->createAppointment($request, true);
    }

    private function createAppointment(Request $request, bool $public)
    {
        $data = $request->validate([
            'patient_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:40'],
            'appointment_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'service_ids' => ['required', 'array', 'min:1'],
            'service_ids.*' => ['required', 'integer', 'distinct', 'exists:services,id'],
        ]);
        $services = Service::whereIn('id', $data['service_ids'])->where('is_active', true)->get();
        if ($services->count() !== count($data['service_ids'])) {
            throw ValidationException::withMessages(['service_ids' => 'Choose only active services.']);
        }

        $duration = (int) $services->sum('duration_minutes');
        $endTime = $this->scheduler->endTime($data['appointment_date'], $data['start_time'], $duration);
        $appointment = DB::transaction(function () use ($data, $services, $endTime, $request) {
            $appointment = Appointment::create([
                'booking_reference' => 'DNT-'.Str::upper(Str::random(8)),
                'patient_name' => $data['patient_name'],
                'email' => strtolower($data['email']),
                'phone' => $data['phone'],
                'appointment_date' => $data['appointment_date'],
                'start_time' => $data['start_time'].':00',
                'end_time' => $endTime,
                'status' => 'pending',
                'created_by' => $request->user()?->id,
            ]);

            $appointment->services()->attach($services->mapWithKeys(fn (Service $service) => [
                $service->id => [
                    'service_price_at_booking' => $service->price,
                    'duration_minutes_at_booking' => $service->duration_minutes,
                ],
            ])->all());
            $appointment->logs()->create([
                'changed_by' => $request->user()?->id,
                'new_status' => 'pending',
                'description' => 'Appointment created.',
            ]);

            return $appointment;
        });

        if ($public) {
            return redirect()->route('booking.success', $appointment->booking_reference)
                ->with('booking_email', strtolower($data['email']));
        }

        return redirect()->route('appointments.show', $appointment)->with('success', 'Appointment created successfully.');
    }

    public function show(Appointment $appointment)
    {
        $appointment->load(['services', 'payments.recorder', 'feedback', 'logs.user']);

        return view('appointments.show', compact('appointment'));
    }

    public function edit(Appointment $appointment)
    {
        if (! in_array($appointment->status, ['pending', 'confirmed'], true)) {
            throw ValidationException::withMessages(['appointment' => 'Only pending or confirmed appointments can be edited.']);
        }

        $appointment->load(['services' => fn ($query) => $query->withTrashed()]);
        $currentServiceIds = $appointment->services->modelKeys();
        $services = Service::withTrashed()
            ->where(function (Builder $query) use ($currentServiceIds) {
                $query->where('is_active', true)->orWhereIn('id', $currentServiceIds);
            })
            ->orderBy('name')
            ->get();

        return view('appointments.edit', compact('appointment', 'services'));
    }

    public function update(Request $request, Appointment $appointment)
    {
        if (! in_array($appointment->status, ['pending', 'confirmed'], true)) {
            throw ValidationException::withMessages(['appointment' => 'Only pending or confirmed appointments can be edited.']);
        }

        $data = $request->validate([
            'patient_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:40'],
            'appointment_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'service_ids' => ['required', 'array', 'min:1'],
            'service_ids.*' => ['required', 'integer', 'distinct', 'exists:services,id'],
        ]);

        $appointment->load(['services' => fn ($query) => $query->withTrashed()]);
        $currentServiceIds = $appointment->services->modelKeys();
        $services = Service::withTrashed()->whereIn('id', $data['service_ids'])->get();
        if ($services->count() !== count($data['service_ids'])) {
            throw ValidationException::withMessages(['service_ids' => 'Choose valid services.']);
        }
        if ($services->contains(fn (Service $service) => (! $service->is_active || $service->trashed())
            && ! in_array($service->id, $currentServiceIds, true))) {
            throw ValidationException::withMessages(['service_ids' => 'Choose only active services.']);
        }

        $duration = (int) $services->sum('duration_minutes');
        $endTime = $this->scheduler->endTime(
            $data['appointment_date'],
            $data['start_time'],
            $duration,
            $appointment->id,
        );

        DB::transaction(function () use ($appointment, $data, $services, $endTime, $request) {
            $appointment->update([
                'patient_name' => $data['patient_name'],
                'email' => strtolower($data['email']),
                'phone' => $data['phone'],
                'appointment_date' => $data['appointment_date'],
                'start_time' => $data['start_time'].':00',
                'end_time' => $endTime,
            ]);
            $appointment->services()->sync($services->mapWithKeys(fn (Service $service) => [
                $service->id => [
                    'service_price_at_booking' => $service->price,
                    'duration_minutes_at_booking' => $service->duration_minutes,
                ],
            ])->all());
            $appointment->logs()->create([
                'changed_by' => $request->user()->id,
                'old_status' => $appointment->status,
                'new_status' => $appointment->status,
                'description' => 'Appointment details updated.',
            ]);
        });

        return redirect()->route('appointments.show', $appointment)->with('success', 'Appointment updated successfully.');
    }

    public function destroy(Appointment $appointment)
    {
        DB::transaction(function () use ($appointment) {
            $appointment->payments()->delete();
            $appointment->feedback()->delete();
            $appointment->logs()->delete();
            $appointment->services()->detach();
            $appointment->delete();
        });

        return redirect()->route('appointments.index')->with('success', 'Appointment deleted successfully.');
    }

    public function updateStatus(Request $request, Appointment $appointment)
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['pending', 'confirmed', 'completed', 'cancelled', 'no_show'])],
            'description' => ['nullable', 'string', 'max:500'],
        ]);
        $transitions = [
            'pending' => ['confirmed', 'cancelled', 'no_show'],
            'confirmed' => ['completed', 'cancelled', 'no_show'],
            'completed' => [],
            'cancelled' => [],
            'no_show' => [],
        ];
        if (! in_array($data['status'], $transitions[$appointment->status] ?? [], true)) {
            throw ValidationException::withMessages(['status' => 'That status change is not allowed.']);
        }

        DB::transaction(function () use ($appointment, $data, $request) {
            $oldStatus = $appointment->status;
            $appointment->update(['status' => $data['status']]);
            $appointment->logs()->create([
                'changed_by' => $request->user()->id,
                'old_status' => $oldStatus,
                'new_status' => $data['status'],
                'description' => $data['description'] ?? null,
            ]);
        });

        return redirect()->route('appointments.show', $appointment)->with('success', 'Appointment status updated.');
    }

    public function updateSchedule(Request $request, Appointment $appointment)
    {
        if (! in_array($appointment->status, ['pending', 'confirmed'], true)) {
            throw ValidationException::withMessages(['appointment_date' => 'Only pending or confirmed appointments can be rescheduled.']);
        }
        $data = $request->validate([
            'appointment_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
        ]);
        $appointment->load('services');
        $duration = (int) $appointment->services->sum(fn (Service $service) => $service->pivot->duration_minutes_at_booking);
        $endTime = $this->scheduler->endTime($data['appointment_date'], $data['start_time'], $duration, $appointment->id);
        $oldSchedule = $appointment->appointment_date->format('Y-m-d').' '.$appointment->start_time;

        DB::transaction(function () use ($appointment, $data, $endTime, $oldSchedule, $request) {
            $appointment->update([
                'appointment_date' => $data['appointment_date'],
                'start_time' => $data['start_time'].':00',
                'end_time' => $endTime,
            ]);
            $appointment->logs()->create([
                'changed_by' => $request->user()->id,
                'old_status' => $appointment->status,
                'new_status' => $appointment->status,
                'description' => "Rescheduled from {$oldSchedule}.",
            ]);
        });

        return redirect()->route('appointments.show', $appointment)->with('success', 'Appointment rescheduled successfully.');
    }
}
