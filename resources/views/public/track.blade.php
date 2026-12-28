@extends('layouts.public')

@section('title', 'Find My Booking')

@section('content')
    <div class="mx-auto max-w-md space-y-4">
        <h1 class="text-2xl font-bold text-slate-800">Find My Booking</h1>

        <form method="post" action="{{ route('booking.lookup') }}" class="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            @csrf
            <div>
                <label for="reference" class="mb-1 block text-sm font-medium text-slate-700">Reference number</label>
                <input id="reference" name="reference" value="{{ old('reference', $lookup['reference'] ?? '') }}" placeholder="DNT-XXXXXXXX" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            </div>
            <div>
                <label for="lookup-email" class="mb-1 block text-sm font-medium text-slate-700">Email used when booking</label>
                <input id="lookup-email" type="email" name="email" value="{{ old('email', $lookup['email'] ?? '') }}" required class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
            </div>
            <button class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Search</button>
        </form>

        @if (! empty($error))
            <p class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{{ $error }}</p>
        @endif

        @if (isset($appointment) && $appointment)
            <section class="space-y-3">
                @include('public._appointment-summary', ['appointment' => $appointment])

                @foreach ($appointment->payments as $payment)
                    <p class="text-sm text-green-700">Paid ₱{{ number_format((float) $payment->amount, 2) }} via {{ $payment->payment_method }}</p>
                @endforeach

                @if (in_array($appointment->status, ['pending', 'confirmed'], true))
                    <form method="post" action="{{ route('booking.cancel') }}" data-confirm="Cancel this appointment?">
                        @csrf
                        <input type="hidden" name="reference" value="{{ $lookup['reference'] }}">
                        <input type="hidden" name="email" value="{{ $lookup['email'] }}">
                        <button class="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Cancel appointment</button>
                    </form>
                @endif

                @if ($appointment->status === 'completed')
                    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 class="mb-2 font-semibold text-slate-800">Your feedback</h2>
                        @if ($appointment->feedback)
                            <p class="text-amber-500" aria-label="{{ $appointment->feedback->rating }} out of 5 stars">
                                @for ($star = 1; $star <= 5; $star++)
                                    {{ $star <= $appointment->feedback->rating ? '★' : '☆' }}
                                @endfor
                            </p>
                            <p class="mt-1 text-slate-600">{{ $appointment->feedback->comment ?: 'No comment provided.' }}</p>
                        @else
                            <form method="post" action="{{ route('booking.feedback') }}" class="space-y-3">
                                @csrf
                                <input type="hidden" name="reference" value="{{ $lookup['reference'] }}">
                                <input type="hidden" name="email" value="{{ $lookup['email'] }}">
                                <div>
                                    <label for="rating" class="mb-1 block text-sm font-medium text-slate-700">Rating</label>
                                    <select id="rating" name="rating" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                                        @foreach ([5, 4, 3, 2, 1] as $rating)
                                            <option value="{{ $rating }}" @selected(old('rating', 5) == $rating)>{{ $rating }} star{{ $rating > 1 ? 's' : '' }}</option>
                                        @endforeach
                                    </select>
                                </div>
                                <div>
                                    <label for="comment" class="mb-1 block text-sm font-medium text-slate-700">Comment (optional)</label>
                                    <textarea id="comment" name="comment" rows="3" maxlength="2000" placeholder="How was your visit?" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">{{ old('comment') }}</textarea>
                                </div>
                                <button class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Send feedback</button>
                            </form>
                        @endif
                    </div>
                @endif
            </section>
        @endif
    </div>
@endsection
