@extends('layouts.app')

@section('title', 'Book appointment')

@section('content')
    <div class="page-heading"><div><p class="eyebrow">Scheduling</p><h1>Book appointment</h1></div></div>
    @include('appointments._form', ['appointment' => null])
@endsection
