@extends('layouts.app')

@section('title', 'Services')

@section('content')
    <div class="page-heading">
        <div><p class="eyebrow">Catalog</p><h1>Dental services</h1></div>
        <a class="button" href="{{ route('admin.services.create') }}">Add service</a>
    </div>
    <section class="panel">
        <form method="get" class="filter-row">
            <label class="search-field">Search services
                <input name="q" value="{{ request('q') }}" placeholder="Service name">
            </label>
            <label>Status
                <select name="status">
                    <option value="">All statuses</option>
                    <option value="active" @selected(request('status') === 'active')>Active</option>
                    <option value="inactive" @selected(request('status') === 'inactive')>Inactive</option>
                </select>
            </label>
            <button class="button" type="submit">Search</button>
            <a class="button button-outline" href="{{ route('admin.services.index') }}">Clear</a>
        </form>
        @if ($services->isEmpty())
            <p class="empty-state">No services match this search.</p>
        @else
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Service</th><th>Price</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                    @foreach ($services as $service)
                        <tr>
                            <td><a href="{{ route('admin.services.show', $service) }}">{{ $service->name }}</a></td>
                            <td>₱{{ number_format((float) $service->price, 2) }}</td>
                            <td>{{ $service->duration_minutes }} min</td>
                            <td><span class="badge {{ $service->is_active ? 'badge-success' : '' }}">{{ $service->is_active ? 'Active' : 'Inactive' }}</span></td>
                            <td class="actions">
                                <a class="button button-small button-outline" href="{{ route('admin.services.show', $service) }}">View</a>
                                <a class="button button-small button-outline" href="{{ route('admin.services.edit', $service) }}">Edit</a>
                                <form method="post" action="{{ route('admin.services.destroy', $service) }}" data-confirm="Delete this service? Existing appointments keep their saved service details.">
                                    @csrf
                                    @method('DELETE')
                                    <button class="button button-small button-danger" type="submit">Delete</button>
                                </form>
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        @endif
        <div class="pagination">{{ $services->links() }}</div>
    </section>
@endsection
