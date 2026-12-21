<?php

namespace App\UseCases\Attendance;

use App\Interfaces\AttendanceRepositoryInterface;
use Carbon\CarbonPeriod;
use Illuminate\Validation\ValidationException;

class MonitorAttendanceUseCase
{
    public function __construct(private AttendanceRepositoryInterface $repository) {}

    public function execute(array $filters): array
    {
        $period = CarbonPeriod::create($filters['start_date'], $filters['end_date']);
        if ($period->getStartDate()->diffInDays($period->getEndDate()) >= 366) {
            throw ValidationException::withMessages(['end_date' => 'Rentang monitoring maksimal 366 hari per permintaan.']);
        }
        [$employees, $counts, $leaveCounts] = $this->repository->monitoring($filters);
        $calendar = app(\App\Services\WorkCalendar::class)->range($filters['start_date'], $filters['end_date']);
        $summary = [];
        foreach ($calendar as $date => $day) {
            $leave = ['permission'=>0, 'sick'=>0, 'leave'=>0];
            foreach ($leaveCounts[$date] ?? [] as $group) {
                $leave[$group->category] = (int) $group->total;
            }
            $working = $day['effective_working_day'];
            $required = $working === null ? null : ($working ? $employees->total() - array_sum($leave) : 0);
            $in = (int) ($counts[$date]->checked_in ?? 0);
            $out = (int) ($counts[$date]->checked_out ?? 0);
            $summary[] = [
                'date' => $date,
                'checked_in' => $in,
                'checked_out' => $out,
                'population' => $employees->total(),
                'required' => $required,
                'effective_working_day' => $working,
                'percentage' => $required ? round(100 * $in / $required, 2) : null,
                'voluntary' => $working === false ? $in : 0,
                'no_check_in' => $working === false ? 0 : $employees->total() - $in - array_sum($leave),
                'on_leave' => array_sum($leave),
                'leave_counts' => $leave,
                'holiday' => $day['holiday_name'],
                'awaiting_check_out' => $in - $out,
            ];
        }

        return ['today' => today()->toDateString(), 'summary' => $summary, 'employees' => $employees];
    }
}
