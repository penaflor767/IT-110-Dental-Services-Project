<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Clinic administration') · {{ config('clinic.name') }}</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <header class="topbar">
        <a class="brand" href="{{ route('dashboard') }}">
            <img class="brand-logo" src="{{ asset('images/logo.png') }}" alt="">
            {{ config('clinic.name') }}
        </a>
        <nav class="nav-links" aria-label="Administration">
            <a href="{{ route('dashboard') }}">Dashboard</a>
            <a href="{{ route('appointments.index') }}">Appointments</a>
            <a href="{{ route('appointments.create') }}">New appointment</a>
            <a href="{{ route('reports.index') }}">Reports</a>
            @if (auth()->user()->role === 'admin')
                <a href="{{ route('admin.services.index') }}">Services</a>
                <a href="{{ route('feedback.index') }}">Feedback</a>
                <a href="{{ route('users.index') }}">Staff accounts</a>
            @endif
            <a href="{{ route('home') }}">Clinic pages</a>
        </nav>
        <div class="account">
            <span>{{ auth()->user()->name }} · {{ ucfirst(auth()->user()->role) }}</span>
            <form method="post" action="{{ route('logout') }}">
                @csrf
                <button class="button button-small button-outline" type="submit">Log out</button>
            </form>
        </div>
    </header>
    <main class="page-shell">
        @if (session('success'))
            <div class="notice notice-success" role="status">{{ session('success') }}</div>
        @endif
        @if ($errors->any())
            <div class="notice notice-error" role="alert">
                <strong>Please correct the following:</strong>
                <ul>
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif
        @yield('content')
    </main>
</body>
</html>
