@extends('layouts.app')

@section('title', $service->name)

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Service details</p><h1>{{ $service->name }}</h1></div>
        <div class="actions">
            <a class="button button-outline" href="{{ route('admin.services.edit', $service) }}">Edit service</a>
            <a class="button button-outline" href="{{ route('admin.services.index') }}">Back to services</a>
        </div>
    </div>
    <section class="panel form-panel">
        <dl class="details">
            <dt>Name</dt><dd>{{ $service->name }}</dd>
            <dt>Price</dt><dd>₱{{ number_format((float) $service->price, 2) }}</dd>
            <dt>Duration</dt><dd>{{ $service->duration_minutes }} minutes</dd>
            <dt>Status</dt><dd>{{ $service->is_active ? 'Active' : 'Inactive' }}</dd>
        </dl>
        <form method="post" action="{{ route('admin.services.destroy', $service) }}" class="form-actions" data-confirm="Delete this service? Existing appointments keep their saved service details.">
            @csrf
            @method('DELETE')
            <button class="button button-danger" type="submit">Delete service</button>
        </form>
    </section>
@endsection
