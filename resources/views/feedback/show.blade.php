@extends('layouts.app')

@section('title', 'Feedback details')

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Patient experience</p><h1>Feedback details</h1></div>
        <div class="actions">
            <a class="button button-outline" href="{{ route('feedback.edit', $feedback) }}">Edit feedback</a>
            <a class="button button-outline" href="{{ route('feedback.index') }}">Back to feedback</a>
        </div>
    </div>
    <section class="panel form-panel">
        <dl class="details">
            <dt>Patient</dt><dd>{{ $feedback->appointment->patient_name }}</dd>
            <dt>Appointment</dt><dd><a href="{{ route('appointments.show', $feedback->appointment) }}">{{ $feedback->appointment->booking_reference }}</a></dd>
            <dt>Rating</dt><dd>{{ $feedback->rating }} / 5</dd>
            <dt>Comment</dt><dd>{{ $feedback->comment ?: 'No comment provided.' }}</dd>
            <dt>Submitted</dt><dd>{{ $feedback->created_at->format('F j, Y g:i A') }}</dd>
        </dl>
        <form method="post" action="{{ route('feedback.destroy', $feedback) }}" class="form-actions" data-confirm="Delete this feedback record?">
            @csrf
            @method('DELETE')
            <button class="button button-danger" type="submit">Delete feedback</button>
        </form>
    </section>
@endsection
