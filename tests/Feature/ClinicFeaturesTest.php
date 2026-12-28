<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClinicFeaturesTest extends TestCase
{
    use RefreshDatabase;

    public function test_active_user_can_sign_in_and_inactive_user_cannot(): void
    {
        $this->withoutVite();
        $active = User::factory()->create([
            'email' => 'active@example.test',
            'password' => 'a-strong-test-password',
            'role' => 'admin',
        ]);
        $this->post(route('login'), [
            'email' => 'active@example.test',
            'password' => 'a-strong-test-password',
        ])->assertRedirect(route('dashboard'));
        $this->assertAuthenticatedAs($active);

        $this->post(route('logout'))->assertRedirect(route('login'));
        $inactive = User::factory()->create([
            'email' => 'inactive@example.test',
            'password' => 'another-strong-test-password',
            'status' => 'inactive',
        ]);
        $this->from(route('login'))->post(route('login'), [
            'email' => $inactive->email,
            'password' => 'another-strong-test-password',
        ])->assertSessionHasErrors(['email']);
        $this->assertGuest();
    }

    public function test_staff_cannot_manage_admin_only_resources(): void
    {
        $this->withoutVite();
        $staff = User::factory()->create(['role' => 'staff']);

        $this->actingAs($staff)->get(route('admin.services.index'))->assertForbidden();
        $this->actingAs($staff)->get(route('users.index'))->assertForbidden();
        $this->actingAs($staff)->get(route('feedback.index'))->assertForbidden();
    }

    public function test_authenticated_admin_pages_render_blade_views(): void
    {
        $this->withoutVite();
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin);

        $this->get(route('dashboard'))->assertOk();
        $this->get(route('dashboard'))->assertSee('data-appointment-chart', false);
        $this->get(route('reports.index'))->assertOk()->assertSee('Appointment report');
        $this->get(route('appointments.index'))->assertOk();
        $this->get(route('appointments.create'))->assertOk();
        $this->get(route('admin.services.index'))->assertOk();
        $this->get(route('admin.services.create'))->assertOk();
        $this->get(route('feedback.index'))->assertOk();
        $this->get(route('users.index'))->assertOk();
    }

    public function test_public_pages_and_booking_are_available_without_staff_sign_in(): void
    {
        $this->withoutVite();
        foreach ([
            route('home'),
            route('about'),
            route('public.services'),
            route('contact'),
            route('booking.create'),
            route('booking.track'),
        ] as $uri) {
            $this->get($uri)->assertOk();
        }

        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->get(route('appointments.index'))->assertRedirect(route('login'));
        $this->get(route('admin.services.index'))->assertRedirect(route('login'));
    }

    public function test_admin_can_create_update_and_delete_a_service_with_flash_messages(): void
    {
        $this->withoutVite();
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin);

        $this->post(route('admin.services.store'), [
            'name' => 'Test Cleaning',
            'price' => '1500.00',
            'duration_minutes' => 60,
            'is_active' => 1,
        ])->assertRedirect(route('admin.services.index'))->assertSessionHas('success');

        $service = Service::where('name', 'Test Cleaning')->firstOrFail();
        $this->get(route('admin.services.show', $service))->assertOk()->assertSee('Test Cleaning');
        $this->get(route('admin.services.index', ['q' => 'Test Clean', 'status' => 'active']))
            ->assertOk()
            ->assertSee('Test Cleaning');
        $this->put(route('admin.services.update', $service), [
            'name' => 'Updated Cleaning',
            'price' => '1750.00',
            'duration_minutes' => 90,
            'is_active' => 1,
        ])->assertRedirect(route('admin.services.index'))->assertSessionHas('success');

        $this->delete(route('admin.services.destroy', $service))
            ->assertRedirect(route('admin.services.index'))
            ->assertSessionHas('success');
        $this->assertSoftDeleted($service);
    }

    public function test_admin_manages_staff_accounts_instead_of_public_registration(): void
    {
        $this->withoutVite();
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin);

        $this->post(route('users.store'), [
            'name' => 'Clinic Staff Member',
            'email' => 'managed-staff@example.test',
            'password' => 'a-strong-staff-password',
            'password_confirmation' => 'a-strong-staff-password',
            'role' => 'staff',
        ])->assertRedirect(route('users.index'))->assertSessionHas('success');

        $staff = User::where('email', 'managed-staff@example.test')->firstOrFail();
        $this->assertSame('staff', $staff->role);
        $this->assertTrue(password_verify('a-strong-staff-password', $staff->password));

        $this->put(route('users.update', $staff), [
            'name' => 'Updated Clinic Staff',
            'email' => 'updated-staff@example.test',
            'password' => '',
            'password_confirmation' => '',
            'role' => 'staff',
            'status' => 'inactive',
        ])->assertRedirect(route('users.index'))->assertSessionHas('success');
        $this->assertDatabaseHas('users', [
            'id' => $staff->id,
            'name' => 'Updated Clinic Staff',
            'status' => 'inactive',
        ]);

        $this->delete(route('users.destroy', $staff))
            ->assertRedirect(route('users.index'))
            ->assertSessionHas('success');
        $this->assertSoftDeleted($staff);
    }

    public function test_appointment_can_be_updated_and_only_admin_can_delete_it(): void
    {
        Carbon::setTestNow('2026-01-05 08:00:00');
        try {
            $this->withoutVite();
            $service = Service::create([
                'name' => 'Appointment CRUD Service',
                'price' => 600,
                'duration_minutes' => 60,
                'is_active' => true,
            ]);
            $appointment = Appointment::create([
                'booking_reference' => 'DNT-CRUD001',
                'patient_name' => 'Before Update',
                'email' => 'before@example.test',
                'phone' => '09123456789',
                'appointment_date' => '2026-01-06',
                'start_time' => '09:00:00',
                'end_time' => '10:00:00',
                'status' => 'pending',
            ]);
            $appointment->services()->attach($service->id, [
                'service_price_at_booking' => $service->price,
                'duration_minutes_at_booking' => $service->duration_minutes,
            ]);
            $staff = User::factory()->create(['role' => 'staff']);
            $this->actingAs($staff)->get(route('appointments.edit', $appointment))->assertOk();
            $this->put(route('appointments.update', $appointment), [
                'patient_name' => 'After Update',
                'email' => 'after@example.test',
                'phone' => '09987654321',
                'appointment_date' => '2026-01-06',
                'start_time' => '10:00',
                'service_ids' => [$service->id],
            ])->assertRedirect(route('appointments.show', $appointment))->assertSessionHas('success');
            $this->assertDatabaseHas('appointments', [
                'id' => $appointment->id,
                'patient_name' => 'After Update',
                'email' => 'after@example.test',
                'start_time' => '10:00:00',
            ]);
            $this->delete(route('appointments.destroy', $appointment))->assertForbidden();

            $admin = User::factory()->create(['role' => 'admin']);
            $this->actingAs($admin)->delete(route('appointments.destroy', $appointment))
                ->assertRedirect(route('appointments.index'))
                ->assertSessionHas('success');
            $this->assertDatabaseMissing('appointments', ['id' => $appointment->id]);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_appointment_booking_validates_slot_conflicts_server_side(): void
    {
        Carbon::setTestNow('2026-01-05 08:00:00');
        try {
            $this->withoutVite();
            $staff = User::factory()->create(['role' => 'staff']);
            $service = Service::create([
                'name' => 'Test Exam',
                'price' => 500,
                'duration_minutes' => 60,
                'is_active' => true,
            ]);
            $booking = [
                'patient_name' => 'Test Patient',
                'email' => 'patient@example.test',
                'phone' => '09123456789',
                'appointment_date' => '2026-01-06',
                'start_time' => '09:00',
                'service_ids' => [$service->id],
            ];

            $this->actingAs($staff)->post(route('appointments.store'), $booking)
                ->assertRedirect();
            $this->assertDatabaseHas('appointments', ['email' => 'patient@example.test']);
            $this->get(route('appointments.show', Appointment::firstOrFail()))->assertOk();

            $this->from(route('appointments.create'))
                ->post(route('appointments.store'), $booking)
                ->assertSessionHasErrors(['start_time']);

            $this->assertSame(1, Appointment::count());
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_public_user_can_book_track_and_cancel_an_appointment_without_staff_account(): void
    {
        Carbon::setTestNow('2026-01-05 08:00:00');
        try {
            $this->withoutVite();
            $service = Service::create([
                'name' => 'Public Exam',
                'price' => 750,
                'duration_minutes' => 60,
                'is_active' => true,
            ]);
            $bookingData = [
                'patient_name' => 'Public Patient',
                'email' => 'PUBLIC@example.test',
                'phone' => '09123456789',
                'appointment_date' => '2026-01-06',
                'start_time' => '09:00',
                'service_ids' => [$service->id],
            ];

            $this->get(route('booking.create', [
                'appointment_date' => $bookingData['appointment_date'],
                'service_ids' => [$service->id],
            ]))->assertOk()->assertSee('Earliest available:')->assertSee('9:00 AM');

            $this->post(route('booking.store'), $bookingData)->assertRedirect();
            $appointment = Appointment::firstOrFail();
            $this->assertNull($appointment->created_by);
            $this->get(route('booking.success', $appointment->booking_reference))
                ->assertOk()
                ->assertSee($appointment->booking_reference);

            $lookup = [
                'reference' => $appointment->booking_reference,
                'email' => 'public@example.test',
            ];
            $this->post(route('booking.lookup'), $lookup)
                ->assertOk()
                ->assertSee('Public Patient');

            $this->post(route('booking.cancel'), $lookup)
                ->assertOk()
                ->assertSee('Appointment cancelled successfully.');
            $this->assertDatabaseHas('appointments', [
                'id' => $appointment->id,
                'status' => 'cancelled',
            ]);
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_public_user_can_submit_feedback_for_a_completed_appointment_once(): void
    {
        $this->withoutVite();
        $service = Service::create([
            'name' => 'Feedback Exam',
            'price' => 500,
            'duration_minutes' => 30,
            'is_active' => true,
        ]);
        $appointment = Appointment::create([
            'booking_reference' => 'DNT-FEEDBACK',
            'patient_name' => 'Feedback Patient',
            'email' => 'feedback@example.test',
            'phone' => '09123456789',
            'appointment_date' => '2026-01-05',
            'start_time' => '09:00:00',
            'end_time' => '09:30:00',
            'status' => 'completed',
        ]);
        $appointment->services()->attach($service->id, [
            'service_price_at_booking' => $service->price,
            'duration_minutes_at_booking' => $service->duration_minutes,
        ]);
        $feedback = [
            'reference' => $appointment->booking_reference,
            'email' => $appointment->email,
            'rating' => 5,
            'comment' => 'Great visit.',
        ];

        $this->post(route('booking.feedback'), $feedback)
            ->assertOk()
            ->assertSee('Thank you for your feedback.');
        $this->assertDatabaseHas('feedback', [
            'appointment_id' => $appointment->id,
            'rating' => 5,
            'comment' => 'Great visit.',
        ]);

        $this->post(route('booking.feedback'), $feedback)
            ->assertOk()
            ->assertSee('Feedback has already been submitted for this appointment.');
    }

    public function test_admin_can_view_edit_and_delete_feedback(): void
    {
        $this->withoutVite();
        $appointment = Appointment::create([
            'booking_reference' => 'DNT-EDITFB1',
            'patient_name' => 'Feedback Patient',
            'email' => 'feedback-crud@example.test',
            'phone' => '09123456789',
            'appointment_date' => '2026-01-05',
            'start_time' => '09:00:00',
            'end_time' => '09:30:00',
            'status' => 'completed',
        ]);
        $feedback = $appointment->feedback()->create(['rating' => 3, 'comment' => 'Initial comment']);
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)
            ->get(route('feedback.show', $feedback))
            ->assertOk()
            ->assertSee('Initial comment');
        $this->put(route('feedback.update', $feedback), ['rating' => 5, 'comment' => 'Updated comment'])
            ->assertRedirect(route('feedback.show', $feedback))
            ->assertSessionHas('success');
        $this->assertDatabaseHas('feedback', ['id' => $feedback->id, 'rating' => 5, 'comment' => 'Updated comment']);
        $this->delete(route('feedback.destroy', $feedback))
            ->assertRedirect(route('feedback.index'))
            ->assertSessionHas('success');
        $this->assertDatabaseMissing('feedback', ['id' => $feedback->id]);
    }

    public function test_seed_creates_at_least_ten_database_records(): void
    {
        config(['clinic.bootstrap_admin.password' => 'test-only-password-123']);
        config(['clinic.bootstrap_staff.password' => 'test-only-password-456']);
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertGreaterThanOrEqual(10, User::count() + Service::count());
        $this->assertSame(9, Service::count());
        $this->assertSame(2, User::count());
        $this->assertSame(2, Appointment::count());
        $this->assertDatabaseCount('payments', 1);
        $this->assertDatabaseCount('feedback', 1);
        $this->assertDatabaseHas('users', ['email' => 'admin@example.test', 'role' => 'admin']);
        $this->assertDatabaseHas('users', ['email' => 'staff@example.test', 'role' => 'staff']);
    }
}
