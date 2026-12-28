@extends('layouts.app')

@section('title', 'Appointments')

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Scheduling</p><h1>Appointments</h1></div>
        <a class="button" href="{{ route('appointments.create') }}">Book appointment</a>
    </div>
    <section class="panel">
        <form method="get" class="filter-row">
            <label class="search-field">Search patient, email, or reference
                <input name="q" value="{{ request('q') }}" placeholder="Start typing, then press Enter">
            </label>
            <label>Status
                <select name="status">
                    <option value="">All statuses</option>
                    @foreach (['pending', 'confirmed', 'completed', 'cancelled', 'no_show'] as $status)
                        <option value="{{ $status }}" @selected(request('status') === $status)>{{ str_replace('_', ' ', ucfirst($status)) }}</option>
                    @endforeach
                </select>
            </label>
            <button class="button" type="submit">Search</button>
            <a class="button button-outline" href="{{ route('appointments.index') }}">Clear</a>
        </form>
        <div class="table-wrap">
            <table>
                <thead><tr><th>Reference</th><th>Patient</th><th>Date</th><th>Time</th><th>Services</th><th>Status</th></tr></thead>
                <tbody>
                @forelse ($appointments as $appointment)
                    <tr>
                        <td><a href="{{ route('appointments.show', $appointment) }}">{{ $appointment->booking_reference }}</a></td>
                        <td>{{ $appointment->patient_name }}</td>
                        <td>{{ $appointment->appointment_date->format('M j, Y') }}</td>
                        <td>{{ substr($appointment->start_time, 0, 5) }}</td>
                        <td>{{ $appointment->services->pluck('name')->join(', ') }}</td>
                        <td><span class="badge">{{ str_replace('_', ' ', ucfirst($appointment->status)) }}</span></td>
                    </tr>
                @empty
                    <tr><td colspan="6" class="empty-state">No appointments match this search.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
        <div class="pagination">{{ $appointments->links() }}</div>
    </section>
@endsection
