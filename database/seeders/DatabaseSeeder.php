<?php

namespace Database\Seeders;

use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            'admin' => config('clinic.bootstrap_admin'),
            'staff' => config('clinic.bootstrap_staff'),
        ] as $role => $account) {
            $email = strtolower((string) $account['email']);
            $user = User::withTrashed()->where('email', $email)->first();
            $generatedPassword = null;

            if (! $user) {
                $password = $account['password'] ?: ($generatedPassword = Str::password(24));
                $user = User::create([
                    'name' => $account['name'],
                    'email' => $email,
                    'password' => Hash::make($password),
                    'role' => $role,
                    'status' => 'active',
                ]);
            } else {
                if ($user->trashed()) {
                    $user->restore();
                }
                $user->update(['status' => 'active', 'role' => $role]);
            }

            if ($generatedPassword && $this->command) {
                $this->command->info("Bootstrap {$role}: {$email}");
                $this->command->info("Generated password (save it now): {$generatedPassword}");
            }
        }

        $services = [
            ['name' => 'Dental Check-up & Consultation', 'price' => 500, 'duration_minutes' => 30],
            ['name' => 'Teeth Cleaning (Oral Prophylaxis)', 'price' => 1000, 'duration_minutes' => 60],
            ['name' => 'Tooth Extraction', 'price' => 1500, 'duration_minutes' => 60],
            ['name' => 'Dental Filling', 'price' => 1200, 'duration_minutes' => 60],
            ['name' => 'Teeth Whitening', 'price' => 5000, 'duration_minutes' => 90],
            ['name' => 'Root Canal Treatment', 'price' => 4500, 'duration_minutes' => 90],
            ['name' => 'Dental Crown', 'price' => 6000, 'duration_minutes' => 90],
            ['name' => 'Denture Consultation', 'price' => 800, 'duration_minutes' => 30],
            ['name' => 'Fluoride Treatment', 'price' => 700, 'duration_minutes' => 30],
        ];

        foreach ($services as $service) {
            $record = Service::withTrashed()->firstOrNew(['name' => $service['name']]);
            if ($record->trashed()) {
                $record->restore();
            }
            $record->fill([...$service, 'is_active' => true])->save();
        }

        if (app()->environment(['local', 'testing'])) {
            $this->call(DemoPresentationSeeder::class);
        }
    }
}
