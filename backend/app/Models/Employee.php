<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Employee extends Model
{
    protected $guarded = ["id"];

    protected function casts(): array
    {
        return [
            'join_date' => 'date',
        ];
    }

    protected function avatarUrl(): Attribute
    {
        return Attribute::get(
            fn() => $this->avatar
                ? Storage::disk('public')->url($this->avatar)
                : null
        );
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function division(): BelongsTo
    {
        return $this->belongsTo(Division::class);
    }

    public function targetAssignments(): HasMany
    {
        return $this->hasMany(TargetAssignment::class, 'employee_id');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'employee_id');
    }
}
