@extends('layouts.app')

@section('title', 'Users')

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Administration</p><h1>Staff accounts</h1></div>
        <a class="button" href="{{ route('users.create') }}">Add account</a>
    </div>
    <section class="panel">
        <form method="get" class="filter-row">
            <label class="search-field">Search accounts
                <input name="q" value="{{ request('q') }}" placeholder="Name or email">
            </label>
            <label>Role
                <select name="role">
                    <option value="">All roles</option>
                    @foreach (['admin', 'staff'] as $role)
                        <option value="{{ $role }}" @selected(request('role') === $role)>{{ ucfirst($role) }}</option>
                    @endforeach
                </select>
            </label>
            <label>Status
                <select name="status">
                    <option value="">All statuses</option>
                    @foreach (['active', 'inactive'] as $status)
                        <option value="{{ $status }}" @selected(request('status') === $status)>{{ ucfirst($status) }}</option>
                    @endforeach
                </select>
            </label>
            <button class="button" type="submit">Search</button>
            <a class="button button-outline" href="{{ route('users.index') }}">Clear</a>
        </form>
        <div class="table-wrap">
            <table>
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                @forelse ($users as $user)
                    <tr>
                        <td><a href="{{ route('users.show', $user) }}">{{ $user->name }}</a></td>
                        <td>{{ $user->email }}</td>
                        <td>{{ ucfirst($user->role) }}</td>
                        <td><span class="badge {{ $user->status === 'active' ? 'badge-success' : '' }}">{{ ucfirst($user->status) }}</span></td>
                        <td class="actions">
                            <a class="button button-small button-outline" href="{{ route('users.show', $user) }}">View</a>
                            <a class="button button-small button-outline" href="{{ route('users.edit', $user) }}">Edit</a>
                            @if ($user->id !== auth()->id())
                                <form method="post" action="{{ route('users.destroy', $user) }}" data-confirm="Delete this account?">
                                    @csrf
                                    @method('DELETE')
                                    <button class="button button-small button-danger" type="submit">Delete</button>
                                </form>
                            @endif
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="5" class="empty-state">No accounts match this search.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
        <div class="pagination">{{ $users->links() }}</div>
    </section>
@endsection
