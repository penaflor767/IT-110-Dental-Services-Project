@extends('layouts.app')

@section('title', 'Edit service')

@section('content')
    <div class="page-heading"><div><p class="eyebrow">Catalog</p><h1>Edit service</h1></div></div>
    <section class="panel form-panel">
        @include('services._form', ['action' => route('admin.services.update', $service), 'method' => 'PUT', 'service' => $service])
    </section>
@endsection
