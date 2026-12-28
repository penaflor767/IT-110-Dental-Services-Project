<?php

use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PublicSiteController;
use App\Http\Controllers\ReportsController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicSiteController::class, 'home'])->name('home');
Route::get('/about', [PublicSiteController::class, 'about'])->name('about');
Route::get('/services', [PublicSiteController::class, 'services'])->name('public.services');
Route::get('/contact', [PublicSiteController::class, 'contact'])->name('contact');
Route::get('/book', [PublicSiteController::class, 'booking'])->name('booking.create');
Route::post('/book', [AppointmentController::class, 'storePublic'])->name('booking.store');
Route::get('/booking/success/{reference}', [PublicSiteController::class, 'bookingSuccess'])->name('booking.success');
Route::get('/track', [PublicSiteController::class, 'track'])->name('booking.track');
Route::post('/track', [PublicSiteController::class, 'lookup'])->name('booking.lookup');
Route::post('/track/cancel', [PublicSiteController::class, 'cancel'])->name('booking.cancel');
Route::post('/track/feedback', [PublicSiteController::class, 'submitFeedback'])->name('booking.feedback');

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
        ->name('logout');
    Route::get('/dashboard', DashboardController::class)->name('dashboard');
    Route::get('/reports', ReportsController::class)->name('reports.index');

    Route::resource('appointments', AppointmentController::class)->only([
        'index', 'create', 'store', 'show', 'edit', 'update',
    ]);
    Route::patch('/appointments/{appointment}/status', [AppointmentController::class, 'updateStatus'])
        ->name('appointments.status');
    Route::patch('/appointments/{appointment}/schedule', [AppointmentController::class, 'updateSchedule'])
        ->name('appointments.schedule');
    Route::post('/appointments/{appointment}/feedback', [FeedbackController::class, 'store'])
        ->name('appointments.feedback.store');
    Route::post('/appointments/{appointment}/payments', [PaymentController::class, 'store'])
        ->name('appointments.payments.store');
});

Route::prefix('admin')->name('admin.')->middleware(['auth', 'admin'])->group(function () {
    Route::get('/', fn () => redirect()->route('dashboard'))->name('home');
    Route::resource('services', ServiceController::class);
});

Route::resource('users', UserController::class)->middleware(['auth', 'admin']);
Route::resource('feedback', FeedbackController::class)
    ->only(['index', 'show', 'edit', 'update', 'destroy'])
    ->middleware(['auth', 'admin']);
Route::delete('/appointments/{appointment}', [AppointmentController::class, 'destroy'])
    ->middleware(['auth', 'admin'])
    ->name('appointments.destroy');

require __DIR__.'/auth.php';
