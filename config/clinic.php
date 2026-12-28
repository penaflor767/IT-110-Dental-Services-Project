<?php

return [
    'name' => 'Jumawan Dental Clinic',
    'address' => [
        'Surigao–Butuan National Highway',
        'P2 Ampayon, Butuan City, Agusan del Norte',
    ],
    'phones' => ['0915 566 9012', '0918 318 1949'],
    'facebook' => 'Jumawan Dental Clinic',
    'maps_url' => 'https://www.google.com/maps/search/?api=1&query=Jumawan+Dental+Clinic+Ampayon+Butuan+City',
    'hours_text' => 'Monday – Saturday, 9:00 AM – 5:00 PM',
    'opening_time' => '09:00',
    'closing_time' => '17:00',
    'slot_interval_minutes' => 30,
    'bootstrap_admin' => [
        'name' => env('BOOTSTRAP_ADMIN_NAME', 'Clinic Administrator'),
        'email' => env('BOOTSTRAP_ADMIN_EMAIL', 'admin@example.test'),
        'password' => env('BOOTSTRAP_ADMIN_PASSWORD'),
    ],
    'bootstrap_staff' => [
        'name' => env('BOOTSTRAP_STAFF_NAME', 'Clinic Staff'),
        'email' => env('BOOTSTRAP_STAFF_EMAIL', 'staff@example.test'),
        'password' => env('BOOTSTRAP_STAFF_PASSWORD'),
    ],
];
