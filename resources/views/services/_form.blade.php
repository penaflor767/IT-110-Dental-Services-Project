<form method="post" action="{{ $action }}" class="form-grid">
    @csrf
    @if ($method !== 'POST')
        @method($method)
    @endif
    <label class="span-2">Service name
        <input name="name" value="{{ old('name', $service?->name) }}" maxlength="120" required>
        @error('name')<small class="field-error">{{ $message }}</small>@enderror
    </label>
    <label>Price (₱)
        <input type="number" name="price" value="{{ old('price', $service?->price) }}" min="0.01" step="0.01" required>
        @error('price')<small class="field-error">{{ $message }}</small>@enderror
    </label>
    <label>Duration (minutes)
        <input type="number" name="duration_minutes" value="{{ old('duration_minutes', $service?->duration_minutes ?? 30) }}" min="30" max="480" step="30" required>
        @error('duration_minutes')<small class="field-error">{{ $message }}</small>@enderror
    </label>
    <label class="inline-label span-2">
        <input type="checkbox" name="is_active" value="1" @checked(old('is_active', $service?->is_active ?? true))>
        Available for appointments
    </label>
    <div class="form-actions span-2">
        <button class="button" type="submit">{{ $service ? 'Save changes' : 'Create service' }}</button>
        <a class="button button-outline" href="{{ route('admin.services.index') }}">Cancel</a>
    </div>
</form>
