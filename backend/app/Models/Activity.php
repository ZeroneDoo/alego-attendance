<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Activity extends Model
{
    use \Illuminate\Database\Eloquent\SoftDeletes;

    public function attachments(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(ActivityAttachment::class);
    }

    public function target(): BelongsTo
    {
        return $this->belongsTo(Target::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function scopeForTaskTarget($query, ?int $id = null)
    {
        return $query->where(function ($q) use ($id) {
            $id ? $q->where('activities.target_id', $id)
                : $q->whereColumn('activities.target_id', 'tasks.target_id');
            $q->orWhere(fn ($legacy) => $legacy->whereNull('activities.target_id')
                ->whereHas('assignment', fn ($a) => $id ? $a->where('target_assignments.target_id', $id)
                    : $a->whereColumn('target_assignments.target_id', 'tasks.target_id')));
        });
    }

    public function task(): BelongsTo
    {
        return $this->belongsTo(Task::class)->withTrashed();
    }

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
