<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Activity extends Model
{
    protected $guarded = ["id"];

    protected function casts(): array
    {
        return [
            'result_value' => 'decimal:2',
            'activity_date' => 'date',
        ];
    }

    public function assignment(): BelongsTo
    {
        return $this->belongsTo(
            TargetAssignment::class,
            'target_assignment_id'
        );
    }
}
