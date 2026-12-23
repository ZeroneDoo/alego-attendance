<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    protected $guarded = ['id'];

    protected $hidden = ['check_in_photo', 'check_out_photo'];

    protected $appends = ['has_check_in_photo', 'has_check_out_photo', 'duration_seconds'];

    public function getHasCheckInPhotoAttribute(): bool
    {
        return (bool) $this->check_in_photo;
    }

    public function getHasCheckOutPhotoAttribute(): bool
    {
        return (bool) $this->check_out_photo;
    }

    public function getDurationSecondsAttribute(): ?int
    {
        if (! $this->check_in_at || ! $this->check_out_at || $this->check_out_at->lt($this->check_in_at)) {
            return null;
        }

        return $this->check_out_at->timestamp - $this->check_in_at->timestamp;
    }

    protected function casts(): array
    {
        return [
            'manual' => 'boolean',
            'manual_checkout' => 'boolean',
            'corrected' => 'boolean',
            'version' => 'integer',
            'captured_in_at' => 'datetime:Y-m-d\TH:i:sP',
            'captured_out_at' => 'datetime:Y-m-d\TH:i:sP',
            'employee_id' => 'integer',
            'attendance_date' => 'date:Y-m-d',
            'check_in_at' => 'datetime:Y-m-d\TH:i:sP',
            'check_out_at' => 'datetime:Y-m-d\TH:i:sP',
            'check_in_latitude' => 'decimal:7',
            'check_in_longitude' => 'decimal:7',
            'check_out_latitude' => 'decimal:7',
            'check_out_longitude' => 'decimal:7',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }
}
