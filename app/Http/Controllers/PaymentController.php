<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    public function store(Request $request, Appointment $appointment)
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'gt:0', 'max:1000000'],
            'payment_method' => ['required', Rule::in(['cash', 'gcash', 'card'])],
        ]);
        if (! in_array($appointment->status, ['confirmed', 'completed'], true)) {
            throw ValidationException::withMessages(['amount' => 'Payment can be recorded only for confirmed or completed appointments.']);
        }
        if ($appointment->payments()->where('payment_status', 'paid')->exists()) {
            throw ValidationException::withMessages(['amount' => 'This appointment has already been paid.']);
        }

        $appointment->payments()->create([
            ...$data,
            'recorded_by' => $request->user()->id,
            'payment_status' => 'paid',
            'paid_at' => now(),
        ]);

        return redirect()->route('appointments.show', $appointment)->with('success', 'Payment recorded successfully.');
    }
}
