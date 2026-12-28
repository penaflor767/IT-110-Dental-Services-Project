@extends('layouts.app')

@section('title', 'Add service')

@section('content')
    <div class="page-heading"><div><p class="eyebrow">Catalog</p><h1>Add service</h1></div></div>
    <section class="panel form-panel">
        @include('services._form', ['action' => route('admin.services.store'), 'method' => 'POST', 'service' => null])
    </section>
@endsection
