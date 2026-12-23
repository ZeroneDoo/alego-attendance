<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Target extends Model
{
    protected $guarded = ['id'];

    protected $hidden = ['cover_path'];

    public const PRIORITIES = ['urgent', 'high', 'normal', 'low'];

    public const STATUSES = ['todo', 'in_progress', 'completed'];

    protected function casts(): array
    {
        return [
            'target_value' => 'decimal:2',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    public function labels(): HasMany
    {
        return $this->hasMany(Label::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(TargetCategory::class, 'category_id');
    }

    public function members(): HasMany
    {
        return $this->assignments()->whereNull('removed_at');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'created_by'
        );
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(TargetAssignment::class);
    }
}
