@extends('layouts.app')

@section('title', 'Edit appointment')

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Scheduling</p><h1>Edit appointment {{ $appointment->booking_reference }}</h1></div>
    </div>
    @include('appointments._form', ['appointment' => $appointment])
@endsection
