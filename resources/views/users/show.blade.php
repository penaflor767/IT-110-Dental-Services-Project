@extends('layouts.app')

@section('title', $user->name)

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Staff account</p><h1>{{ $user->name }}</h1></div>
        <div class="actions">
            <a class="button button-outline" href="{{ route('users.edit', $user) }}">Edit account</a>
            <a class="button button-outline" href="{{ route('users.index') }}">Back to accounts</a>
        </div>
    </div>
    <section class="panel form-panel">
        <dl class="details">
            <dt>Name</dt><dd>{{ $user->name }}</dd>
            <dt>Email</dt><dd>{{ $user->email }}</dd>
            <dt>Role</dt><dd>{{ ucfirst($user->role) }}</dd>
            <dt>Status</dt><dd>{{ ucfirst($user->status) }}</dd>
            <dt>Created</dt><dd>{{ $user->created_at->format('F j, Y g:i A') }}</dd>
        </dl>
        @if ($user->id !== auth()->id())
            <form method="post" action="{{ route('users.destroy', $user) }}" class="form-actions" data-confirm="Delete this account?">
                @csrf
                @method('DELETE')
                <button class="button button-danger" type="submit">Delete account</button>
            </form>
        @endif
    </section>
@endsection
