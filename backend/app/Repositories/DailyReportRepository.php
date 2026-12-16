<?php

namespace App\Repositories;

use App\Interfaces\DailyReportRepositoryInterface;
use App\Models\DailyReport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DailyReportRepository implements DailyReportRepositoryInterface
{
    public function reports(?int $owner = null, array $filters = []): Builder
    {
        $q = DailyReport::query();
        if ($owner !== null) {
            $q->where('employee_id', $owner);
        } else {
            $q->whereHas('employee.user', function ($q) use ($filters) {
                $q->where('role', 'employee');
                if (($filters['account_status'] ?? 'active') === 'active') {
                    $q->where('is_active', true);
                }
            })->with(['employee:id,user_id,employee_code,division_id', 'employee.user:id,name,is_active', 'employee.division:id,name']);
            if (isset($filters['employee_id'])) {
                $q->where('employee_id', $filters['employee_id']);
            }
            if (isset($filters['division_id'])) {
                $q->whereHas('employee', fn ($q) => $q->where('division_id', $filters['division_id']));
            }
        }
        if (isset($filters['date'])) {
            $q->where('report_date', $filters['date']);
        }

        return $q;
    }

    public function save(DailyReport $report): DailyReport
    {
        try {
            $report->saveOrFail();
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['report' => 'Laporan hari ini sudah ada.']);
        }

        return $report;
    }

    public function population(array $filters, string $date, string $checkedStatus): \Illuminate\Database\Query\Builder
    {
        $q = DB::table('employees as e')->join('users as u', 'u.id', '=', 'e.user_id')->leftJoin('divisions as d', 'd.id', '=', 'e.division_id')
            ->leftJoin('attendances as a', fn ($join) => $join->on('a.employee_id', '=', 'e.id')->where('a.attendance_date', $date))
            ->leftJoin('daily_reports as r', fn ($join) => $join->on('r.employee_id', '=', 'e.id')->where('r.report_date', $date))
            ->where('u.role', 'employee')
            ->select('e.id as employee_id', 'e.employee_code', 'u.name', 'u.is_active', 'e.division_id', 'd.name as division_name', 'a.check_in_at', 'a.check_out_at', 'r.id as report_id', 'r.title', 'r.submitted_at')
            ->selectRaw("CASE WHEN r.id IS NOT NULL THEN 'submitted' WHEN a.check_in_at IS NULL THEN 'not_checked_in' ELSE ? END AS status", [$checkedStatus]);
        if (($filters['account_status'] ?? 'active') === 'active') {
            $q->where('u.is_active', true);
        }
        if (isset($filters['employee_id'])) {
            $q->where('e.id', $filters['employee_id']);
        }
        if (isset($filters['division_id'])) {
            $q->where('e.division_id', $filters['division_id']);
        }
        $rows = DB::query()->fromSub($q,'population');
        if (isset($filters['status'])) {
            $rows->where('status',$filters['status']);
        }

        return $rows;
    }
}
