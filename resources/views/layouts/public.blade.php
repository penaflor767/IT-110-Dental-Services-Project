<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title', config('clinic.name')) · {{ config('clinic.name') }}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
    <header class="border-b border-slate-200 bg-white">
        <nav class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3" aria-label="Main navigation">
            <a href="{{ route('home') }}" class="flex items-center gap-2 text-lg font-bold text-teal-700">
                <img src="{{ asset('images/logo.png') }}" alt="" class="h-9 w-9">
                {{ config('clinic.name') }}
            </a>
            <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
                <a href="{{ route('about') }}" @class(['text-teal-700' => request()->routeIs('about'), 'text-slate-600 hover:text-teal-700' => ! request()->routeIs('about')])>About</a>
                <a href="{{ route('public.services') }}" @class(['text-teal-700' => request()->routeIs('public.services'), 'text-slate-600 hover:text-teal-700' => ! request()->routeIs('public.services')])>Services</a>
                <a href="{{ route('contact') }}" @class(['text-teal-700' => request()->routeIs('contact'), 'text-slate-600 hover:text-teal-700' => ! request()->routeIs('contact')])>Contact</a>
                <a href="{{ route('booking.track') }}" @class(['text-teal-700' => request()->routeIs('booking.track'), 'text-slate-600 hover:text-teal-700' => ! request()->routeIs('booking.track')])>My Booking</a>
                <a href="{{ route('booking.create') }}" class="rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white hover:bg-teal-700">Book Now</a>
                @auth
                    <a href="{{ route('dashboard') }}" class="text-slate-600 hover:text-teal-700">Staff dashboard</a>
                    <form method="post" action="{{ route('logout') }}">
                        @csrf
                        <button class="text-slate-600 hover:text-teal-700" type="submit">Log out</button>
                    </form>
                @else
                    <a href="{{ route('login') }}" class="text-slate-600 hover:text-teal-700">Staff login</a>
                @endauth
            </div>
        </nav>
    </header>

    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        @if (session('success') || isset($success))
            <div class="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">{{ session('success') ?? $success }}</div>
        @endif
        @if ($errors->any())
            <div class="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                <ul class="list-inside list-disc">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif
        @yield('content')
    </main>

    <footer class="border-t border-slate-200 bg-white">
        <div class="mx-auto grid max-w-5xl gap-6 px-4 py-8 text-sm text-slate-600 sm:grid-cols-3">
            <div>
                <p class="font-semibold text-slate-800">{{ config('clinic.name') }}</p>
                @foreach (config('clinic.address') as $line)
                    <p>{{ $line }}</p>
                @endforeach
            </div>
            <div>
                <p class="font-semibold text-slate-800">Contact</p>
                @foreach (config('clinic.phones') as $phone)
                    <p>{{ $phone }}</p>
                @endforeach
                <p>{{ config('clinic.hours_text') }}</p>
            </div>
            <div>
                <p class="font-semibold text-slate-800">Links</p>
                <p><a href="{{ route('about') }}" class="hover:underline">About us</a></p>
                <p><a href="{{ route('contact') }}" class="hover:underline">Contact us</a></p>
                <p><a href="{{ route('login') }}" class="hover:underline">Staff login</a></p>
            </div>
        </div>
        <p class="border-t border-slate-100 py-3 text-center text-xs text-slate-400">© {{ now()->year }} {{ config('clinic.name') }}</p>
    </footer>

    <dialog class="max-h-[90vh] max-w-4xl rounded-xl bg-transparent p-0 backdrop:bg-black/80" data-gallery-dialog>
        <div class="relative p-4">
            <button type="button" class="absolute right-6 top-6 rounded-full bg-black/60 px-3 py-1 text-2xl text-white" data-gallery-close aria-label="Close preview">×</button>
            <img src="" alt="" class="max-h-[78vh] rounded-lg" data-gallery-preview>
            <div class="mt-3 flex items-center justify-between gap-4 text-sm text-white">
                <button type="button" class="rounded bg-white/20 px-3 py-1 hover:bg-white/30" data-gallery-prev>← Prev</button>
                <p class="text-center" data-gallery-caption></p>
                <button type="button" class="rounded bg-white/20 px-3 py-1 hover:bg-white/30" data-gallery-next>Next →</button>
            </div>
        </div>
    </dialog>
</body>
</html>
