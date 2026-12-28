@extends('layouts.app')

@section('title', 'Reports')

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Clinic records</p><h1>Appointment report</h1></div>
        <button class="button" type="button" data-print>Print report</button>
    </div>
    <section class="panel report-filters">
        <form method="get" class="filter-row">
            <label>From
                <input type="date" name="from" value="{{ $from }}" required>
                @error('from')<small class="field-error">{{ $message }}</small>@enderror
            </label>
            <label>To
                <input type="date" name="to" value="{{ $to }}" required>
                @error('to')<small class="field-error">{{ $message }}</small>@enderror
            </label>
            <button class="button" type="submit">Generate</button>
        </form>
    </section>
    <section class="panel report-content">
        <p class="muted">Period: {{ \Carbon\Carbon::parse($from)->format('M j, Y') }} – {{ \Carbon\Carbon::parse($to)->format('M j, Y') }}</p>
        <div class="stat-grid" aria-label="Report totals">
            <article class="stat-card"><span>Appointments</span><strong>{{ $appointments->count() }}</strong></article>
            <article class="stat-card"><span>Pending</span><strong>{{ $statusCounts->get('pending', 0) }}</strong></article>
            <article class="stat-card"><span>Completed</span><strong>{{ $statusCounts->get('completed', 0) }}</strong></article>
            <article class="stat-card"><span>Paid revenue</span><strong>₱{{ number_format((float) $paidRevenue, 2) }}</strong></article>
        </div>
        <div class="table-wrap">
            <table>
                <thead><tr><th>Reference</th><th>Patient</th><th>Date / time</th><th>Services</th><th>Status</th><th>Paid</th></tr></thead>
                <tbody>
                @forelse ($appointments as $appointment)
                    <tr>
                        <td>{{ $appointment->booking_reference }}</td>
                        <td>{{ $appointment->patient_name }}</td>
                        <td>{{ $appointment->appointment_date->format('M j, Y') }} · {{ substr($appointment->start_time, 0, 5) }}</td>
                        <td>{{ $appointment->services->pluck('name')->join(', ') }}</td>
                        <td>{{ str_replace('_', ' ', ucfirst($appointment->status)) }}</td>
                        <td>₱{{ number_format((float) $appointment->payments->where('payment_status', 'paid')->sum('amount'), 2) }}</td>
                    </tr>
                @empty
                    <tr><td colspan="6" class="empty-state">No appointments were found for this period.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
    </section>
@endsection
