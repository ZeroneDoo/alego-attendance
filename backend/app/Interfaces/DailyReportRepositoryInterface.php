<?php

namespace App\Interfaces;

use App\Models\DailyReport;
use Illuminate\Database\Eloquent\Builder;

interface DailyReportRepositoryInterface
{
    public function reports(?int $owner = null, array $filters = []): Builder;

    public function population(array $filters, string $date, string $checkedStatus, string $obligation): \Illuminate\Database\Query\Builder;

    public function save(DailyReport $report): DailyReport;
}
