@extends('layouts.app')

@section('title', 'Feedback')

@section('content')
    <div class="page-heading"><div><p class="eyebrow">Patient experience</p><h1>Feedback</h1></div></div>
    <section class="panel">
        <form method="get" class="filter-row">
            <label class="search-field">Search patient or appointment
                <input name="q" value="{{ request('q') }}" placeholder="Patient name or reference">
            </label>
            <label>Rating
                <select name="rating">
                    <option value="">All ratings</option>
                    @foreach (range(5, 1) as $rating)
                        <option value="{{ $rating }}" @selected((string) request('rating') === (string) $rating)>{{ $rating }} / 5</option>
                    @endforeach
                </select>
            </label>
            <button class="button" type="submit">Search</button>
            <a class="button button-outline" href="{{ route('feedback.index') }}">Clear</a>
        </form>
        <div class="table-wrap">
            <table>
                <thead><tr><th>Patient</th><th>Appointment</th><th>Rating</th><th>Comment</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                @forelse ($feedback as $item)
                    <tr>
                        <td>{{ $item->appointment->patient_name }}</td>
                        <td><a href="{{ route('appointments.show', $item->appointment) }}">{{ $item->appointment->booking_reference }}</a></td>
                        <td>{{ $item->rating }} / 5</td>
                        <td>{{ $item->comment ?: '—' }}</td>
                        <td>{{ $item->created_at->format('M j, Y') }}</td>
                        <td class="actions">
                            <a class="button button-small button-outline" href="{{ route('feedback.show', $item) }}">View</a>
                            <a class="button button-small button-outline" href="{{ route('feedback.edit', $item) }}">Edit</a>
                            <form method="post" action="{{ route('feedback.destroy', $item) }}" data-confirm="Delete this feedback record?">
                                @csrf
                                @method('DELETE')
                                <button class="button button-small button-danger" type="submit">Delete</button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="6" class="empty-state">No feedback matches this search.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
        <div class="pagination">{{ $feedback->links() }}</div>
    </section>
@endsection
