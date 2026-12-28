@extends('layouts.app')

@section('title', 'Edit feedback')

@section('content')
    <div class="page-heading"><div><p class="eyebrow">Patient experience</p><h1>Edit feedback</h1></div></div>
    <section class="panel form-panel">
        <p>Appointment: <a href="{{ route('appointments.show', $feedback->appointment) }}">{{ $feedback->appointment->booking_reference }}</a></p>
        <form method="post" action="{{ route('feedback.update', $feedback) }}" class="stack">
            @csrf
            @method('PUT')
            <label>Rating
                <select name="rating" required>
                    @foreach (range(5, 1) as $rating)
                        <option value="{{ $rating }}" @selected((int) old('rating', $feedback->rating) === $rating)>{{ $rating }} / 5</option>
                    @endforeach
                </select>
                @error('rating')<small class="field-error">{{ $message }}</small>@enderror
            </label>
            <label>Comment
                <textarea name="comment" rows="5" maxlength="2000">{{ old('comment', $feedback->comment) }}</textarea>
                @error('comment')<small class="field-error">{{ $message }}</small>@enderror
            </label>
            <div class="form-actions">
                <button class="button" type="submit">Save feedback</button>
                <a class="button button-outline" href="{{ route('feedback.show', $feedback) }}">Cancel</a>
            </div>
        </form>
    </section>
@endsection
