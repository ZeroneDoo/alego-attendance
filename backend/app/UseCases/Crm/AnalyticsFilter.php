<?php

namespace App\UseCases\Crm;

use App\Models\User;
use Carbon\CarbonImmutable;

final readonly class AnalyticsFilter
{
    public CarbonImmutable $start;

    public CarbonImmutable $end;

    public string $today;

    public string $upcoming;

    public string $period;

    public ?int $employee;

    public ?int $division;

    public ?int $target;

    public ?int $category;

    public int $limit;

    public function __construct(public User $actor, array $input)
    {
        $now = CarbonImmutable::today('Asia/Jakarta');
        $this->today = $now->toDateString();
        $this->upcoming = $now->addDays(3)->toDateString();
        $this->period = $input['period'] ?? 'this_month';
        [$this->start,$this->end] = match ($this->period) {
            'today' => [$now, $now],
            'last_7_days' => [$now->subDays(6), $now],
            'last_30_days' => [$now->subDays(29), $now],
            'this_month' => [$now->startOfMonth(), $now->endOfMonth()->startOfDay()],
            'last_month' => [$now->startOfMonth()->subMonth(), $now->startOfMonth()->subDay()],
            'this_year' => [$now->startOfYear(), $now->endOfYear()->startOfDay()],
            'custom' => [CarbonImmutable::parse($input['start_date'], 'Asia/Jakarta'), CarbonImmutable::parse($input['end_date'], 'Asia/Jakarta')],
        };
        $this->employee = $actor->role === 'employee' ? $actor->employee->id : ($input['employee_id'] ?? null);
        $this->division = $input['division_id'] ?? null;
        $this->target = $input['target_id'] ?? null;
        $this->category = $input['target_category_id'] ?? null;
        $this->limit = $input['per_page'] ?? 15;
    }
}
