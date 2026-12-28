<form method="post" action="{{ $action }}" class="form-grid">
    @csrf
    @if ($method !== 'POST')
        @method($method)
    @endif
    <label>Name
        <input name="name" value="{{ old('name', $account?->name) }}" required maxlength="120">
        @error('name')<small class="field-error">{{ $message }}</small>@enderror
    </label>
    <label>Email
        <input type="email" name="email" value="{{ old('email', $account?->email) }}" required>
        @error('email')<small class="field-error">{{ $message }}</small>@enderror
    </label>
    <label>Password {{ $account ? '(leave blank to keep current)' : '' }}
        <input type="password" name="password" @required(!$account) minlength="12" autocomplete="new-password">
        @error('password')<small class="field-error">{{ $message }}</small>@enderror
    </label>
    <label>Confirm password
        <input type="password" name="password_confirmation" @required(!$account) minlength="12" autocomplete="new-password">
    </label>
    <label>Role
        <select name="role" required>
            @foreach (['staff', 'admin'] as $role)
                <option value="{{ $role }}" @selected(old('role', $account?->role ?? 'staff') === $role)>{{ ucfirst($role) }}</option>
            @endforeach
        </select>
    </label>
    @if ($account)
        <label>Status
            <select name="status" required>
                @foreach (['active', 'inactive'] as $status)
                    <option value="{{ $status }}" @selected(old('status', $account->status) === $status)>{{ ucfirst($status) }}</option>
                @endforeach
            </select>
        </label>
    @endif
    <div class="form-actions span-2">
        <button class="button" type="submit">{{ $account ? 'Save changes' : 'Create account' }}</button>
        <a class="button button-outline" href="{{ route('users.index') }}">Cancel</a>
    </div>
</form>
