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
        [$employees, $counts] = $this->repository->monitoring($filters);
        $summary = [];
        foreach ($period as $day) {
            $date = $day->toDateString();
            $in = (int) ($counts[$date]->checked_in ?? 0);
            $out = (int) ($counts[$date]->checked_out ?? 0);
            $summary[] = [
                'date' => $date,
                'checked_in' => $in,
                'checked_out' => $out,
                'no_check_in' => $employees->total() - $in,
                'awaiting_check_out' => $in - $out,
            ];
        }

        return ['today' => today()->toDateString(), 'summary' => $summary, 'employees' => $employees];
    }
}
