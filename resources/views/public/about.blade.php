@extends('layouts.public')

@section('title', 'About Us')

@section('content')
    <div class="space-y-12">
        <section class="flex flex-col items-center gap-6 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:p-8">
            <img src="{{ asset('images/logo.png') }}" alt="{{ config('clinic.name') }} logo" class="h-36 w-36 shrink-0">
            <div>
                <h1 class="text-2xl font-bold text-slate-800">About {{ config('clinic.name') }}</h1>
                <p class="mt-3 text-slate-600">{{ config('clinic.name') }} is located in Ampayon, Butuan City. We provide quality dental care and dental education, with a clinic dedicated to oral health and comfort.</p>
                <p class="mt-2 text-slate-600">Our team offers a range of services to meet your dental needs, and you can reserve a visit online in a few steps.</p>
            </div>
        </section>

        <section class="grid gap-4 sm:grid-cols-3">
            @foreach ([['Comfort first', 'We aim to make every visit relaxed, from the waiting area to the dental chair.'], ['Skilled professionals', 'A team of trained dental professionals ready to meet your dental needs.'], ['Easy to find', 'Right along the Surigao–Butuan National Highway in Ampayon, Butuan City.']] as [$title, $text])
                <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 class="font-semibold text-slate-800">{{ $title }}</h2>
                    <p class="text-sm text-slate-500">{{ $text }}</p>
                </div>
            @endforeach
        </section>

        <section class="space-y-8">
            <h2 class="text-xl font-bold text-slate-800">Take a look inside</h2>
            @foreach ($gallery as $sectionIndex => $section)
                <section>
                    <h3 class="text-lg font-bold text-slate-800">{{ $section['title'] }}</h3>
                    <p class="mb-3 text-sm text-slate-500">{{ $section['description'] }}</p>
                    <div @class(['grid gap-4', 'sm:grid-cols-2' => count($section['images']) === 2, 'sm:grid-cols-2 lg:grid-cols-3' => count($section['images']) > 2])>
                        @foreach ($section['images'] as $image)
                            <figure class="overflow-hidden rounded-xl border border-slate-200 bg-white">
                                <button type="button" class="block w-full overflow-hidden" data-gallery-open data-gallery-group="{{ $sectionIndex }}" data-gallery-index="{{ $loop->index }}" data-caption="{{ $image['caption'] }}">
                                    <img src="{{ asset($image['src']) }}" alt="{{ $image['alt'] }}" loading="lazy" class="aspect-[4/3] w-full object-cover transition hover:scale-105">
                                </button>
                                <figcaption class="px-3 py-2 text-sm text-slate-600">{{ $image['caption'] }}</figcaption>
                            </figure>
                        @endforeach
                    </div>
                </section>
            @endforeach
        </section>

        <section class="public-cta rounded-2xl bg-teal-600 px-6 py-8 text-center text-white">
            <h2 class="text-xl font-bold">Ready for your visit?</h2>
            <div class="mt-4 flex flex-wrap justify-center gap-3">
                <a href="{{ route('booking.create') }}" class="rounded-lg bg-white px-5 py-2 font-semibold text-teal-700 hover:bg-teal-50">Book an appointment</a>
                <a href="{{ route('contact') }}" class="rounded-lg border border-white px-5 py-2 font-semibold hover:bg-teal-700">Contact us</a>
            </div>
        </section>
    </div>
@endsection
