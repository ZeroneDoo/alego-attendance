<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TargetAssignment extends Model
{
    protected $guarded = ['id'];

    // protected function casts(): array
    // {
    //     return [
    //         'is_completed' => 'boolean',
    //         'target_value' => 'decimal:2',
    //         'current_value' => 'decimal:2',
    //     ];
    // }

    public function target(): BelongsTo
    {
        return $this->belongsTo(Target::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(
            Employee::class,
            'employee_id'
        );
    }

    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class, 'target_assignment_id');
    }
}
