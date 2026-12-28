@extends('layouts.public')

@section('title', 'Our Services')

@section('content')
    <div>
        <h1 class="text-2xl font-bold text-slate-800">Our Services</h1>
        <div class="mt-6 grid gap-4 sm:grid-cols-2">
            @forelse ($services as $service)
                <div class="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div>
                        <h2 class="font-semibold text-slate-800">{{ $service->name }}</h2>
                        <p class="text-sm text-slate-500">{{ $service->duration_minutes }} minutes</p>
                        <p class="mt-1 font-bold text-teal-700">₱{{ number_format((float) $service->price, 2) }}</p>
                    </div>
                    <a href="{{ route('booking.create', ['service_ids' => [$service->id]]) }}" class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Book</a>
                </div>
            @empty
                <p class="text-sm text-slate-500">No services are currently available.</p>
            @endforelse
        </div>
    </div>
@endsection
