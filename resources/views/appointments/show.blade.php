@extends('layouts.app')

@section('title', 'Appointment '.$appointment->booking_reference)

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Appointment details</p><h1>{{ $appointment->booking_reference }}</h1></div>
        <div class="actions">
            @if (in_array($appointment->status, ['pending', 'confirmed'], true))
                <a class="button button-outline" href="{{ route('appointments.edit', $appointment) }}">Edit</a>
            @endif
            @if (auth()->user()->role === 'admin')
                <form method="post" action="{{ route('appointments.destroy', $appointment) }}" data-confirm="Permanently delete this appointment and its related records?">
                    @csrf
                    @method('DELETE')
                    <button class="button button-danger" type="submit">Delete</button>
                </form>
            @endif
            <a class="button button-outline" href="{{ route('appointments.index') }}">Back to appointments</a>
        </div>
    </div>
    <div class="detail-grid">
        <section class="panel">
            <h2>Patient and schedule</h2>
            <dl class="details">
                <dt>Patient</dt><dd>{{ $appointment->patient_name }}</dd>
                <dt>Email</dt><dd>{{ $appointment->email }}</dd>
                <dt>Phone</dt><dd>{{ $appointment->phone }}</dd>
                <dt>Date</dt><dd>{{ $appointment->appointment_date->format('F j, Y') }}</dd>
                <dt>Time</dt><dd>{{ substr($appointment->start_time, 0, 5) }}–{{ substr($appointment->end_time, 0, 5) }}</dd>
                <dt>Status</dt><dd><span class="badge">{{ str_replace('_', ' ', ucfirst($appointment->status)) }}</span></dd>
            </dl>
            <h3>Booked services</h3>
            <ul class="plain-list">
                @foreach ($appointment->services as $service)
                    <li>{{ $service->name }} <span>₱{{ number_format((float) $service->pivot->service_price_at_booking, 2) }}</span></li>
                @endforeach
            </ul>
            <p class="total-line">Total <strong>₱{{ number_format((float) $appointment->services->sum('pivot.service_price_at_booking'), 2) }}</strong></p>

            @php
                $nextStatuses = [
                    'pending' => ['confirmed', 'cancelled', 'no_show'],
                    'confirmed' => ['completed', 'cancelled', 'no_show'],
                    'completed' => [],
                    'cancelled' => [],
                    'no_show' => [],
                ][$appointment->status] ?? [];
            @endphp
            @if ($nextStatuses)
                <form method="post" action="{{ route('appointments.status', $appointment) }}" class="inline-form">
                    @csrf
                    @method('PATCH')
                    <label>Update status
                        <select name="status" required>
                            @foreach ($nextStatuses as $status)
                                <option value="{{ $status }}">{{ str_replace('_', ' ', ucfirst($status)) }}</option>
                            @endforeach
                        </select>
                    </label>
                    <label>Note (optional)<input name="description" maxlength="500"></label>
                    <button class="button" type="submit">Save status</button>
                </form>
            @endif
        </section>

        <div class="stack">
            @if (in_array($appointment->status, ['pending', 'confirmed'], true))
                <section class="panel">
                    <h2>Reschedule</h2>
                    <form method="post" action="{{ route('appointments.schedule', $appointment) }}" class="stack">
                        @csrf
                        @method('PATCH')
                        <label>New date
                            <input type="date" name="appointment_date" value="{{ $appointment->appointment_date->format('Y-m-d') }}" min="{{ today()->toDateString() }}" required>
                        </label>
                        <label>New start time
                            <select name="start_time" required>
                                @foreach (range(9 * 60, 16 * 60 + 30, 30) as $minutes)
                                    @php($time = sprintf('%02d:%02d', intdiv($minutes, 60), $minutes % 60))
                                    <option value="{{ $time }}" @selected(substr($appointment->start_time, 0, 5) === $time)>{{ \Carbon\Carbon::createFromFormat('H:i', $time)->format('g:i A') }}</option>
                                @endforeach
                            </select>
                        </label>
                        <button class="button button-outline" type="submit">Save schedule</button>
                    </form>
                </section>
            @endif

            @if (in_array($appointment->status, ['confirmed', 'completed'], true) && ! $appointment->payments->where('payment_status', 'paid')->count())
                <section class="panel">
                    <h2>Record payment</h2>
                    <form method="post" action="{{ route('appointments.payments.store', $appointment) }}" class="stack">
                        @csrf
                        <label>Amount (₱)<input type="number" name="amount" min="0.01" step="0.01" required></label>
                        <label>Method
                            <select name="payment_method" required>
                                <option value="cash">Cash</option><option value="gcash">GCash</option><option value="card">Card</option>
                            </select>
                        </label>
                        <button class="button" type="submit">Record payment</button>
                    </form>
                </section>
            @endif

            @if ($appointment->status === 'completed' && ! $appointment->feedback)
                <section class="panel">
                    <h2>Feedback</h2>
                    <form method="post" action="{{ route('appointments.feedback.store', $appointment) }}" class="stack">
                        @csrf
                        <label>Rating
                            <select name="rating" required>
                                @foreach (range(5, 1) as $rating)
                                    <option value="{{ $rating }}">{{ $rating }} star{{ $rating === 1 ? '' : 's' }}</option>
                                @endforeach
                            </select>
                        </label>
                        <label>Comment<textarea name="comment" rows="3" maxlength="2000"></textarea></label>
                        <button class="button" type="submit">Save feedback</button>
                    </form>
                </section>
            @elseif ($appointment->feedback)
                <section class="panel">
                    <h2>Patient feedback</h2>
                    <p>{{ $appointment->feedback->rating }} / 5</p>
                    <p>{{ $appointment->feedback->comment ?: 'No comment provided.' }}</p>
                </section>
            @endif

            @if ($appointment->payments->isNotEmpty())
                <section class="panel">
                    <h2>Payments</h2>
                    <ul class="plain-list">
                        @foreach ($appointment->payments as $payment)
                            <li>₱{{ number_format((float) $payment->amount, 2) }} · {{ strtoupper($payment->payment_method) }} · {{ $payment->payment_status }}</li>
                        @endforeach
                    </ul>
                </section>
            @endif
        </div>
    </div>
    @if ($appointment->logs->isNotEmpty())
        <section class="panel">
            <h2>Appointment history</h2>
            <ul class="history-list">
                @foreach ($appointment->logs as $log)
                    <li><strong>{{ ucfirst($log->new_status) }}</strong> · {{ $log->description }} <span>{{ $log->created_at->format('M j, Y g:i A') }}</span></li>
                @endforeach
            </ul>
        </section>
    @endif
@endsection
