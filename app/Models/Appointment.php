<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    protected $fillable = [
        'booking_reference',
        'patient_name',
        'email',
        'phone',
        'appointment_date',
        'start_time',
        'end_time',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return ['appointment_date' => 'date'];
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function services()
    {
        return $this->belongsToMany(Service::class, 'appointment_services', 'appointment_id', 'service_id')
            ->withPivot('service_price_at_booking', 'duration_minutes_at_booking');
    }

    public function feedback()
    {
        return $this->hasOne(Feedback::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function logs()
    {
        return $this->hasMany(AppointmentLog::class);
    }
}
