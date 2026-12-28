<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GuestAuthAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_login_is_available_but_public_registration_and_password_reset_are_not(): void
    {
        $this->withoutVite();

        $this->get(route('login'))
            ->assertOk()
            ->assertSee('Sign in')
            ->assertSee('Back to clinic home')
            ->assertDontSee('Create an account')
            ->assertDontSee('Forgot your password');
        $this->get('/register')->assertNotFound();
        $this->post('/register')->assertNotFound();
        $this->get('/forgot-password')->assertNotFound();
        $this->post('/forgot-password')->assertNotFound();
        $this->get('/reset-password/example-token')->assertNotFound();
    }
}
