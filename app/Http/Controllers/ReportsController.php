<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use Illuminate\Http\Request;

class ReportsController extends Controller
{
    public function __invoke(Request $request)
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ]);
        $from = $filters['from'] ?? today()->startOfMonth()->toDateString();
        $to = $filters['to'] ?? today()->toDateString();

        $appointments = Appointment::with(['services', 'payments'])
            ->whereBetween('appointment_date', [$from, $to])
            ->orderBy('appointment_date')
            ->orderBy('start_time')
            ->get();
        $statusCounts = $appointments->countBy('status');
        $paidRevenue = $appointments
            ->flatMap(fn (Appointment $appointment) => $appointment->payments)
            ->where('payment_status', 'paid')
            ->sum('amount');

        return view('reports.index', compact('appointments', 'from', 'to', 'statusCounts', 'paidRevenue'));
    }
}
