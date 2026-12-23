<?php

namespace App\Repositories;

use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Models\WorkSchedule;

class WorkScheduleRepository implements WorkScheduleRepositoryInterface
{
    public function get(bool $forUpdate = false): WorkSchedule
    {
        $query = WorkSchedule::query();
        if ($forUpdate) {
            $query->lockForUpdate();
        }

        return $query->findOrFail(WorkSchedule::GLOBAL_ID);
    }

    public function update(WorkSchedule $schedule, array $hours): void
    {
        $schedule->update([
            'start_time' => $hours['start_time'].':00',
            'end_time' => $hours['end_time'].':00',
        ]);
    }
}
