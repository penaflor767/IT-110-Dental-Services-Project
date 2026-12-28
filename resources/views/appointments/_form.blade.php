@php
    $selectedServiceIds = old('service_ids');
    if (! is_array($selectedServiceIds)) {
        $selectedServiceIds = $appointment?->services->modelKeys() ?? [];
    }
    $startTime = old('start_time', $appointment ? substr($appointment->start_time, 0, 5) : '');
@endphp

<section class="panel form-panel">
    <form method="post" action="{{ $appointment ? route('appointments.update', $appointment) : route('appointments.store') }}" class="form-grid" data-appointment-form>
        @csrf
        @if ($appointment)
            @method('PUT')
        @endif
        <label>Patient name
            <input name="patient_name" value="{{ old('patient_name', $appointment?->patient_name) }}" required maxlength="120">
            @error('patient_name')<small class="field-error">{{ $message }}</small>@enderror
        </label>
        <label>Email
            <input type="email" name="email" value="{{ old('email', $appointment?->email) }}" required maxlength="255">
            @error('email')<small class="field-error">{{ $message }}</small>@enderror
        </label>
        <label>Phone
            <input name="phone" value="{{ old('phone', $appointment?->phone) }}" required maxlength="40">
            @error('phone')<small class="field-error">{{ $message }}</small>@enderror
        </label>
        <label>Date
            <input type="date" name="appointment_date" value="{{ old('appointment_date', $appointment?->appointment_date?->format('Y-m-d')) }}" min="{{ today()->toDateString() }}" required>
            @error('appointment_date')<small class="field-error">{{ $message }}</small>@enderror
        </label>
        <label>Start time
            <select name="start_time" required>
                <option value="">Select a time</option>
                @foreach (range(9 * 60, 16 * 60 + 30, 30) as $minutes)
                    @php($time = sprintf('%02d:%02d', intdiv($minutes, 60), $minutes % 60))
                    <option value="{{ $time }}" @selected($startTime === $time)>{{ \Carbon\Carbon::createFromFormat('H:i', $time)->format('g:i A') }}</option>
                @endforeach
            </select>
            @error('start_time')<small class="field-error">{{ $message }}</small>@enderror
        </label>
        <fieldset class="service-picker span-2">
            <legend>Services</legend>
            <label for="service_ids">Select one or more services
                <select id="service_ids" name="service_ids[]" multiple size="6" required aria-describedby="service-select-help">
                    @foreach ($services as $service)
                        <option value="{{ $service->id }}" data-price="{{ $service->price }}" data-duration="{{ $service->duration_minutes }}" @selected(in_array($service->id, $selectedServiceIds))>
                            {{ $service->name }} · ₱{{ number_format((float) $service->price, 2) }} · {{ $service->duration_minutes }} min
                        </option>
                    @endforeach
                </select>
                <small id="service-select-help" class="muted">Use Ctrl or Command to select multiple services.</small>
            </label>
            @error('service_ids')<small class="field-error">{{ $message }}</small>@enderror
            @error('service_ids.*')<small class="field-error">{{ $message }}</small>@enderror
            <p class="computed-total" data-total aria-live="polite">Select a service to calculate the visit.</p>
        </fieldset>
        <div class="form-actions span-2">
            <button class="button" type="submit">{{ $appointment ? 'Save appointment' : 'Create appointment' }}</button>
            <a class="button button-outline" href="{{ $appointment ? route('appointments.show', $appointment) : route('appointments.index') }}">Cancel</a>
        </div>
    </form>
</section>
