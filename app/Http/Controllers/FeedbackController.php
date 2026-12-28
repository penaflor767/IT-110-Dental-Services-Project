<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Feedback;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FeedbackController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'rating' => ['nullable', 'integer', 'between:1,5'],
        ]);
        $feedback = Feedback::with('appointment.services')
            ->when($filters['q'] ?? null, function (Builder $query, string $search) {
                $query->whereHas('appointment', function (Builder $query) use ($search) {
                    $query->where('patient_name', 'like', "%{$search}%")
                        ->orWhere('booking_reference', 'like', "%{$search}%");
                });
            })
            ->when($filters['rating'] ?? null, fn (Builder $query, int $rating) => $query->where('rating', $rating))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return view('feedback.index', compact('feedback'));
    }

    public function show(Feedback $feedback)
    {
        $feedback->load('appointment.services');

        return view('feedback.show', compact('feedback'));
    }

    public function edit(Feedback $feedback)
    {
        $feedback->load('appointment');

        return view('feedback.edit', compact('feedback'));
    }

    public function update(Request $request, Feedback $feedback)
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ]);
        $feedback->update($data);

        return redirect()->route('feedback.show', $feedback)->with('success', 'Feedback updated successfully.');
    }

    public function destroy(Feedback $feedback)
    {
        $feedback->delete();

        return redirect()->route('feedback.index')->with('success', 'Feedback deleted successfully.');
    }

    public function store(Request $request, Appointment $appointment)
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ]);
        if ($appointment->status !== 'completed') {
            throw ValidationException::withMessages(['rating' => 'Feedback is available only after a completed appointment.']);
        }
        if ($appointment->feedback()->exists()) {
            throw ValidationException::withMessages(['rating' => 'Feedback has already been submitted for this appointment.']);
        }

        $appointment->feedback()->create($data);

        return redirect()->route('appointments.show', $appointment)->with('success', 'Feedback submitted successfully.');
    }
}
