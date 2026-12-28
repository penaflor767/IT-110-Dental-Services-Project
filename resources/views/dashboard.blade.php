@extends('layouts.app')

@section('title', 'Dashboard')

@section('content')
    <div class="page-heading">
        <div>
            <p class="eyebrow">Clinic overview</p>
            <h1>Dashboard</h1>
        </div>
        <a class="button" href="{{ route('appointments.create') }}">Book appointment</a>
    </div>

    <section class="stat-grid" aria-label="Clinic statistics">
        <article class="stat-card"><span>Today's appointments</span><strong>{{ $stats['today'] }}</strong></article>
        <article class="stat-card"><span>Pending appointments</span><strong>{{ $stats['pending'] }}</strong></article>
        <article class="stat-card"><span>Paid revenue</span><strong>₱{{ number_format((float) $stats['revenue'], 2) }}</strong></article>
        <article class="stat-card"><span>Average feedback</span><strong>{{ $stats['rating'] ? number_format((float) $stats['rating'], 1) : '—' }} / 5</strong></article>
    </section>

    <section class="panel chart-panel">
        <h2>Appointments by status</h2>
        <div class="chart-container">
            <canvas
                data-appointment-chart
                data-labels="{{ json_encode($chartData['labels'], JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_TAG) }}"
                data-values="{{ json_encode($chartData['values'], JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_TAG) }}"
                role="img"
                aria-label="Bar chart showing appointment totals by status"
            ></canvas>
        </div>
        <ul class="chart-status-list">
            @foreach ($chartData['labels'] as $index => $label)
                <li><span>{{ ucfirst($label) }}</span><strong>{{ $chartData['values'][$index] }}</strong></li>
            @endforeach
        </ul>
    </section>

    <section class="panel">
        <div class="panel-heading">
            <h2>Upcoming appointments</h2>
            <a href="{{ route('appointments.index') }}">View all</a>
        </div>
        @if ($upcoming->isEmpty())
            <p class="empty-state">No upcoming appointments.</p>
        @else
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Patient</th><th>Date</th><th>Time</th><th>Services</th><th>Status</th></tr></thead>
                    <tbody>
                    @foreach ($upcoming as $appointment)
                        <tr>
                            <td><a href="{{ route('appointments.show', $appointment) }}">{{ $appointment->patient_name }}</a></td>
                            <td>{{ $appointment->appointment_date->format('M j, Y') }}</td>
                            <td>{{ substr($appointment->start_time, 0, 5) }}</td>
                            <td>{{ $appointment->services->pluck('name')->join(', ') }}</td>
                            <td><span class="badge">{{ str_replace('_', ' ', ucfirst($appointment->status)) }}</span></td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </section>
@endsection
