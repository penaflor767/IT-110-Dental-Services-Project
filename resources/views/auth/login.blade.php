<x-guest-layout>
    <form method="POST" action="{{ route('login') }}" class="stack">
        @csrf
        <label for="email">Email address
            <input id="email" type="email" name="email" value="{{ old('email') }}" required autofocus autocomplete="username">
            @error('email')<small class="field-error">{{ $message }}</small>@enderror
        </label>
        <label for="password">Password
            <input id="password" type="password" name="password" required autocomplete="current-password">
            @error('password')<small class="field-error">{{ $message }}</small>@enderror
        </label>
        <label class="inline-label" for="remember">
            <input id="remember" type="checkbox" name="remember">
            Remember me
        </label>
        <button class="button" type="submit">Sign in</button>
    </form>
    <p class="login-return"><a href="{{ route('home') }}">Back to clinic home</a></p>
</x-guest-layout>
