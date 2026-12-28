<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Service extends Model
{
    use SoftDeletes;

    protected $fillable = ['name', 'price', 'duration_minutes', 'is_active'];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'duration_minutes' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function appointments()
    {
        return $this->belongsToMany(Appointment::class, 'appointment_services', 'service_id', 'appointment_id')
            ->withPivot('service_price_at_booking', 'duration_minutes_at_booking');
    }
}
