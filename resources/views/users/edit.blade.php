@extends('layouts.app')

@section('title', 'Edit account')

@section('content')
    <div class="page-heading"><div><p class="eyebrow">Administration</p><h1>Edit account</h1></div></div>
    <section class="panel form-panel">
        @include('users._form', ['action' => route('users.update', $user), 'method' => 'PUT', 'account' => $user])
    </section>
@endsection
