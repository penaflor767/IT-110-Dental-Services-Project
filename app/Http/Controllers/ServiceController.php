<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ServiceController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);
        $services = Service::query()
            ->when($filters['q'] ?? null, fn (Builder $query, string $search) => $query->where('name', 'like', "%{$search}%"))
            ->when(isset($filters['status']), fn (Builder $query) => $query->where('is_active', $filters['status'] === 'active'))
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return view('services.index', compact('services'));
    }

    public function show(Service $service)
    {
        return view('services.show', compact('service'));
    }

    public function create()
    {
        return view('services.create');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120', Rule::unique('services', 'name')->whereNull('deleted_at')],
            'price' => ['required', 'numeric', 'gt:0', 'max:1000000'],
            'duration_minutes' => ['required', 'integer', 'min:30', 'max:480'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
        $this->validateDuration($data['duration_minutes']);
        $data['is_active'] = $request->boolean('is_active');

        Service::create($data);

        return redirect()->route('admin.services.index')->with('success', 'Service created successfully.');
    }

    public function edit(Service $service)
    {
        return view('services.edit', compact('service'));
    }

    public function update(Request $request, Service $service)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120', Rule::unique('services', 'name')->ignore($service->id)->whereNull('deleted_at')],
            'price' => ['required', 'numeric', 'gt:0', 'max:1000000'],
            'duration_minutes' => ['required', 'integer', 'min:30', 'max:480'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
        $this->validateDuration($data['duration_minutes']);
        $data['is_active'] = $request->boolean('is_active');
        $service->update($data);

        return redirect()->route('admin.services.index')->with('success', 'Service updated successfully.');
    }

    public function destroy(Service $service)
    {
        $service->delete();

        return redirect()->route('admin.services.index')->with('success', 'Service deleted successfully.');
    }

    private function validateDuration(int $minutes): void
    {
        if ($minutes % 30 !== 0) {
            throw ValidationException::withMessages([
                'duration_minutes' => 'Duration must be in 30-minute increments.',
            ]);
        }
    }
}
