<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitors_see_the_public_clinic_landing_page_first(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertSee('Book your dental visit online')
            ->assertSee('Staff login')
            ->assertSee('Choose a service, pick a time, and book your visit online.')
            ->assertDontSee('Sign in to choose');
    }
}
