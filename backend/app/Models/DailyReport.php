<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DailyReport extends Model
{
    protected $guarded = ['id'];

    protected $hidden = ['user_id', 'type', 'summary', 'obstacles', 'next_plan', 'status'];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function notes(): HasMany
    {
        return $this->hasMany(DailyReportNote::class);
    }

    protected function casts(): array
    {
        return [
            'report_date' => 'date:Y-m-d',
            'submitted_at' => 'datetime:Y-m-d\TH:i:sP',
            'deadline_at_submission' => 'datetime:Y-m-d\TH:i:sP',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function marketingAnalyses(): HasMany
    {
        return $this->hasMany(
            MarketingPostAnalysis::class
        );
    }
}
