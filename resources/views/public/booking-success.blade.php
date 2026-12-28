@extends('layouts.public')

@section('title', 'Booking Confirmation')

@section('content')
    @if (! $appointment)
        <div class="text-center">
            <p class="text-slate-600">Booking details are not available in this browser session.</p>
            <a href="{{ route('booking.track') }}" class="text-teal-700 underline">Look up a booking</a>
        </div>
    @else
        <div class="mx-auto max-w-md space-y-4">
            <div class="text-center">
                <p class="text-4xl" aria-hidden="true">✅</p>
                <h1 class="text-2xl font-bold text-slate-800">You're booked!</h1>
                <p class="text-sm text-slate-500">Save your reference number. You'll need it with your email to view or cancel.</p>
                <p class="mt-3 rounded-lg bg-teal-50 py-3 text-2xl font-bold tracking-widest text-teal-700">{{ $appointment->booking_reference }}</p>
            </div>
            @include('public._appointment-summary', ['appointment' => $appointment])
            <p class="text-center text-xs text-slate-500">The clinic will confirm your appointment shortly.</p>
            <div class="text-center"><a href="{{ route('home') }}" class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Back to home</a></div>
        </div>
    @endif
@endsection
