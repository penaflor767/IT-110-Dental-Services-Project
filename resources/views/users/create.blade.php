@extends('layouts.app')

@section('title', 'Add account')

@section('content')
    <div class="page-heading"><div><p class="eyebrow">Administration</p><h1>Add staff account</h1></div></div>
    <section class="panel form-panel">
        @include('users._form', ['action' => route('users.store'), 'method' => 'POST', 'account' => null])
    </section>
@endsection
