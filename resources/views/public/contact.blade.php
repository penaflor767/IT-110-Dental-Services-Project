@extends('layouts.public')

@section('title', 'Contact Us')

@section('content')
    <div class="space-y-10">
        <div>
            <h1 class="text-2xl font-bold text-slate-800">Contact Us</h1>
            <p class="mt-1 text-slate-500">Call us, message us on Facebook, or drop by the clinic.</p>
        </div>

        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 class="text-sm font-semibold uppercase text-slate-500">Address</h2>
                <p class="mt-1 text-sm font-medium text-slate-800">{{ implode(', ', config('clinic.address')) }}</p>
            </div>
            <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 class="text-sm font-semibold uppercase text-slate-500">Phone</h2>
                @foreach (config('clinic.phones') as $phone)
                    <a href="tel:+63{{ substr(preg_replace('/\\D+/', '', $phone), 1) }}" class="mt-1 block text-sm font-medium text-teal-700 hover:underline">{{ $phone }}</a>
                @endforeach
            </div>
            <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 class="text-sm font-semibold uppercase text-slate-500">Facebook</h2>
                <p class="mt-1 text-sm font-medium text-slate-800">{{ config('clinic.facebook') }}</p>
            </div>
            <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 class="text-sm font-semibold uppercase text-slate-500">Clinic hours</h2>
                <p class="mt-1 text-sm font-medium text-slate-800">{{ config('clinic.hours_text') }}</p>
            </div>
        </section>

        <section class="space-y-3">
            <h2 class="text-xl font-bold text-slate-800">Find us</h2>
            <img src="{{ asset('images/clinic-map.jpg') }}" alt="Map showing the location of {{ config('clinic.name') }} in Ampayon, Butuan City" class="w-full rounded-xl border border-slate-200">
            <div class="flex flex-wrap items-center gap-3">
                <a href="{{ config('clinic.maps_url') }}" target="_blank" rel="noreferrer" class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Open in Google Maps</a>
                <span class="text-sm text-slate-500">Tip: scan the QR code on the map to locate us.</span>
            </div>
        </section>

        <section class="grid gap-6 lg:grid-cols-3">
            <div class="space-y-3 lg:col-span-2">
                <h2 class="text-xl font-bold text-slate-800">How to get here</h2>
                @foreach ([['Coming from Butuan City proper', 'Follow the Surigao–Butuan National Highway toward Ampayon.'], ['Coming from Cabadbaran City', 'Take the road from the north. The clinic is by the road, near Ampayon Central Elementary School.'], ['Coming from Bayugan City', 'Take the Maharlika Highway. It meets the Surigao–Butuan National Highway close to the clinic.']] as [$from, $directions])
                    <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h3 class="font-semibold text-slate-800">{{ $from }}</h3>
                        <p class="text-sm text-slate-600">{{ $directions }}</p>
                    </div>
                @endforeach
            </div>
            <div>
                <h2 class="mb-3 text-xl font-bold text-slate-800">Nearby landmarks</h2>
                <ul class="space-y-2 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-700 shadow-sm">
                    @foreach (['Petron', 'Caltex', 'Jollibee', 'Ampayon Central Elementary School', 'Holy Cross Parish', 'Ampayon Public Market'] as $landmark)
                        <li>{{ $landmark }}</li>
                    @endforeach
                </ul>
            </div>
        </section>

        <section class="rounded-2xl bg-teal-50 px-6 py-6 text-center">
            <p class="font-semibold text-slate-800">Prefer to book online?</p>
            <a href="{{ route('booking.create') }}" class="mt-3 inline-block rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">Book an appointment</a>
        </section>
    </div>
@endsection
