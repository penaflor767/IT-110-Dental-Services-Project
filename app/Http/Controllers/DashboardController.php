<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Feedback;
use App\Models\Payment;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $statuses = ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'];
        $appointmentCounts = Appointment::query()->pluck('status')->countBy();
        $chartData = [
            'labels' => array_map(fn (string $status) => str_replace('_', ' ', ucfirst($status)), $statuses),
            'values' => array_map(fn (string $status) => $appointmentCounts->get($status, 0), $statuses),
        ];
        $stats = [
            'today' => Appointment::whereDate('appointment_date', today())->whereNotIn('status', ['cancelled'])->count(),
            'pending' => Appointment::where('status', 'pending')->count(),
            'revenue' => Payment::where('payment_status', 'paid')->sum('amount'),
            'rating' => Feedback::avg('rating'),
        ];

        $upcoming = Appointment::with('services')
            ->whereDate('appointment_date', '>=', today())
            ->whereIn('status', ['pending', 'confirmed'])
            ->orderBy('appointment_date')
            ->orderBy('start_time')
            ->limit(6)
            ->get();

        return view('dashboard', compact('stats', 'upcoming', 'chartData'));
    }
}
