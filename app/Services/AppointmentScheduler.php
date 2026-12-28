<?php

namespace App\Services;

use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Validation\ValidationException;

class AppointmentScheduler
{
    public function endTime(string $dateString, string $timeString, int $duration, ?int $exceptId = null): string
    {
        $timezone = config('app.timezone');
        $date = Carbon::createFromFormat('!Y-m-d', $dateString, $timezone);
        $start = Carbon::createFromFormat('!H:i', $timeString, $timezone);
        $startMinutes = ((int) $start->format('H') * 60) + (int) $start->format('i');
        $openingMinutes = $this->minutes(config('clinic.opening_time'));
        $closingMinutes = $this->minutes(config('clinic.closing_time'));
        $interval = (int) config('clinic.slot_interval_minutes');
        $endMinutes = $startMinutes + $duration;

        if ($date->isSunday()) {
            throw ValidationException::withMessages(['appointment_date' => 'The clinic is closed on Sundays.']);
        }
        if ($startMinutes < $openingMinutes || $startMinutes >= $closingMinutes || $startMinutes % $interval !== 0 || $endMinutes > $closingMinutes) {
            throw ValidationException::withMessages(['start_time' => 'The appointment must fit within clinic hours and start on a valid time interval.']);
        }
        if ($dateString === today()->toDateString() && $startMinutes <= (now()->hour * 60 + now()->minute)) {
            throw ValidationException::withMessages(['start_time' => 'Appointment time must be in the future.']);
        }

        $endTime = sprintf('%02d:%02d:00', intdiv($endMinutes, 60), $endMinutes % 60);
        $conflicts = Appointment::whereDate('appointment_date', $dateString)
            ->whereIn('status', ['pending', 'confirmed'])
            ->where('start_time', '<', $endTime)
            ->where('end_time', '>', $timeString.':00');
        if ($exceptId) {
            $conflicts->whereKeyNot($exceptId);
        }
        if ($conflicts->exists()) {
            throw ValidationException::withMessages(['start_time' => 'That time conflicts with another appointment.']);
        }

        return $endTime;
    }

    public function availableSlots(string $dateString, int $duration): array
    {
        $openingMinutes = $this->minutes(config('clinic.opening_time'));
        $closingMinutes = $this->minutes(config('clinic.closing_time'));
        $interval = (int) config('clinic.slot_interval_minutes');
        $slots = [];

        for ($startMinutes = $openingMinutes; $startMinutes < $closingMinutes; $startMinutes += $interval) {
            if ($startMinutes + $duration > $closingMinutes) {
                continue;
            }

            $start = sprintf('%02d:%02d', intdiv($startMinutes, 60), $startMinutes % 60);
            try {
                $end = $this->endTime($dateString, $start, $duration);
                $slots[] = ['start' => $start, 'end' => substr($end, 0, 5)];
            } catch (ValidationException) {
                continue;
            }
        }

        return $slots;
    }

    private function minutes(string $time): int
    {
        [$hours, $minutes] = array_map('intval', explode(':', $time));

        return $hours * 60 + $minutes;
    }
}
