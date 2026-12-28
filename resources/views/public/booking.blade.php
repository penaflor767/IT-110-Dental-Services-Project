@extends('layouts.public')

@section('title', 'Book an Appointment')

@section('content')
    <div class="mx-auto max-w-2xl space-y-6">
        <h1 class="text-2xl font-bold text-slate-800">Book an Appointment</h1>

        <form method="get" action="{{ route('booking.create') }}" class="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 class="font-semibold text-slate-800">1. Services & schedule</h2>
            <fieldset>
                <legend class="mb-2 block text-sm font-medium text-slate-700">Choose one or more services</legend>
                <div class="space-y-2">
                    @forelse ($services as $service)
                        <label class="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 hover:border-teal-600">
                            <input type="checkbox" name="service_ids[]" value="{{ $service->id }}" @checked(in_array($service->id, $selectedIds, true)) class="mt-1 h-4 w-4 accent-teal-600">
                            <span class="flex-1">
                                <span class="block font-medium text-slate-800">{{ $service->name }}</span>
                                <span class="text-sm text-slate-500">₱{{ number_format((float) $service->price, 2) }} · {{ $service->duration_minutes }} min</span>
                            </span>
                        </label>
                    @empty
                        <p class="text-sm text-slate-500">No services are available for booking at this time.</p>
                    @endforelse
                </div>
            </fieldset>
            <div>
                <label for="appointment-date" class="mb-1 block text-sm font-medium text-slate-700">Date</label>
                <input id="appointment-date" required type="date" name="appointment_date" min="{{ today()->toDateString() }}" value="{{ $appointmentDate }}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600">
            </div>
            <button type="submit" class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Find available time</button>
        </form>

        @if ($appointmentDate && $selectedIds)
            @if ($slots)
                @php
                    $totalDuration = $selectedServices->sum('duration_minutes');
                    $totalPrice = $selectedServices->sum('price');
                    $slot = $slots[0];
                @endphp
                <section class="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 class="font-semibold text-slate-800">2. Your details</h2>
                    <p class="text-sm text-slate-600">Combined visit: <b>{{ $totalDuration }} minutes</b> · Estimated total: <b>₱{{ number_format((float) $totalPrice, 2) }}</b></p>
                    <p class="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-800">
                        Earliest available: <b>{{ \Carbon\Carbon::createFromFormat('H:i', $slot['start'])->format('g:i A') }} – {{ \Carbon\Carbon::createFromFormat('H:i', $slot['end'])->format('g:i A') }}</b>.
                        This time will be assigned automatically.
                    </p>
                    <form method="post" action="{{ route('booking.store') }}" class="space-y-4">
                        @csrf
                        @foreach ($selectedIds as $serviceId)
                            <input type="hidden" name="service_ids[]" value="{{ $serviceId }}">
                        @endforeach
                        <input type="hidden" name="appointment_date" value="{{ $appointmentDate }}">
                        <input type="hidden" name="start_time" value="{{ $slot['start'] }}">
                        <div>
                            <label for="patient-name" class="mb-1 block text-sm font-medium text-slate-700">Full name</label>
                            <input id="patient-name" name="patient_name" value="{{ old('patient_name') }}" required maxlength="120" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                        </div>
                        <div class="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label for="patient-email" class="mb-1 block text-sm font-medium text-slate-700">Email</label>
                                <input id="patient-email" type="email" name="email" value="{{ old('email') }}" required maxlength="255" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            </div>
                            <div>
                                <label for="patient-phone" class="mb-1 block text-sm font-medium text-slate-700">Phone</label>
                                <input id="patient-phone" type="tel" name="phone" value="{{ old('phone') }}" required maxlength="40" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            </div>
                        </div>
                        <button class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Confirm Booking</button>
                    </form>
                </section>
            @else
                <p class="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">No unoccupied time fits all selected services on this date. The clinic may be closed; try another date or fewer services.</p>
            @endif
        @endif
    </div>
@endsection
