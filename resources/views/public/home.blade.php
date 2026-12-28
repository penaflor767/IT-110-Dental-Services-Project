@extends('layouts.public')

@section('title', 'Home')

@section('content')
    <div class="space-y-12">
        <section class="public-hero rounded-2xl bg-teal-600 px-6 py-14 text-center text-white">
            <h1 class="text-3xl font-bold sm:text-4xl">Book your dental visit online</h1>
            <p class="mx-auto mt-3 max-w-xl text-teal-50">Choose a service, pick a time, and book your visit online.</p>
            <a href="{{ route('booking.create') }}" class="mt-6 inline-block rounded-lg bg-white px-6 py-2.5 font-semibold text-teal-700 hover:bg-teal-50">Book an Appointment</a>
        </section>

        <section>
            <h2 class="mb-4 text-xl font-bold text-slate-800">How it works</h2>
            <div class="grid gap-4 sm:grid-cols-3">
                @foreach ([['1', 'Choose a service', 'Pick the treatment you need.'], ['2', 'Pick a date & time', 'See which slots are open.'], ['3', 'Get your reference', 'Use it with your email to view or cancel your booking.']] as [$number, $title, $text])
                    <div class="rounded-xl border border-slate-200 bg-white p-5">
                        <span class="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-700">{{ $number }}</span>
                        <h3 class="mt-3 font-semibold text-slate-800">{{ $title }}</h3>
                        <p class="text-sm text-slate-500">{{ $text }}</p>
                    </div>
                @endforeach
            </div>
        </section>

        <section>
            <div class="mb-4 flex items-center justify-between">
                <h2 class="text-xl font-bold text-slate-800">Popular services</h2>
                <a href="{{ route('public.services') }}" class="text-sm font-medium text-teal-700">View all &rarr;</a>
            </div>
            <div class="grid gap-4 sm:grid-cols-3">
                @forelse ($services as $service)
                    <div class="rounded-xl border border-slate-200 bg-white p-5">
                        <h3 class="font-semibold text-slate-800">{{ $service->name }}</h3>
                        <p class="mt-1 text-sm text-slate-500">{{ $service->duration_minutes }} minutes</p>
                        <p class="mt-2 font-bold text-teal-700">₱{{ number_format((float) $service->price, 2) }}</p>
                    </div>
                @empty
                    <p class="text-sm text-slate-500">Service information will be available soon.</p>
                @endforelse
            </div>
        </section>

        <section>
            <div class="mb-4 flex items-center justify-between">
                <h2 class="text-xl font-bold text-slate-800">Visit our clinic</h2>
                <a href="{{ route('about') }}" class="text-sm font-medium text-teal-700">More about us &rarr;</a>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
                @foreach ([['treatment-room-2.jpg', 'Treatment room'], ['waiting-area-1.jpg', 'Waiting area']] as [$image, $caption])
                    <figure class="overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <img src="{{ asset('images/'.$image) }}" alt="{{ $caption }}" loading="lazy" class="aspect-[4/3] w-full object-cover">
                        <figcaption class="px-3 py-2 text-sm text-slate-600">{{ $caption }}</figcaption>
                    </figure>
                @endforeach
            </div>
        </section>
    </div>
@endsection
