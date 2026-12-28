<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class DemoPresentationSeeder extends Seeder
{
    public function run(): void
    {
        $adminEmail = strtolower((string) config('clinic.bootstrap_admin.email'));
        $admin = User::where('email', $adminEmail)->firstOrFail();
        $service = Service::where('name', 'Dental Check-up & Consultation')->firstOrFail();
        $pendingDate = today()->addDay();
        while ($pendingDate->isSunday()) {
            $pendingDate->addDay();
        }

        $demoAppointments = [
            [
                'booking_reference' => 'DEMO-PENDING01',
                'patient_name' => 'Demo Patient One',
                'email' => 'patient.one@example.test',
                'phone' => '09120000001',
                'appointment_date' => $pendingDate->toDateString(),
                'start_time' => '09:00',
                'status' => 'pending',
            ],
            [
                'booking_reference' => 'DEMO-COMPLETE1',
                'patient_name' => 'Demo Patient Two',
                'email' => 'patient.two@example.test',
                'phone' => '09120000002',
                'appointment_date' => today()->subDays(3)->toDateString(),
                'start_time' => '11:00',
                'status' => 'completed',
            ],
        ];

        foreach ($demoAppointments as $data) {
            $endTime = Carbon::createFromFormat('H:i', $data['start_time'])
                ->addMinutes($service->duration_minutes)
                ->format('H:i:s');
            $appointment = Appointment::firstOrCreate(
                ['booking_reference' => $data['booking_reference']],
                [
                    ...$data,
                    'start_time' => $data['start_time'].':00',
                    'end_time' => $endTime,
                    'created_by' => $admin->id,
                ],
            );
            $appointment->services()->syncWithoutDetaching([
                $service->id => [
                    'service_price_at_booking' => $service->price,
                    'duration_minutes_at_booking' => $service->duration_minutes,
                ],
            ]);

            if ($data['status'] === 'completed') {
                $appointment->payments()->firstOrCreate(
                    ['payment_status' => 'paid'],
                    [
                        'recorded_by' => $admin->id,
                        'amount' => $service->price,
                        'payment_method' => 'cash',
                        'paid_at' => now(),
                    ],
                );
                $appointment->feedback()->firstOrCreate([], [
                    'rating' => 5,
                    'comment' => 'Demo feedback record.',
                ]);
            }
        }
    }
}
