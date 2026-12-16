<?php

namespace App\UseCases\WorkSchedule;

use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Models\WorkSchedule;
use App\Services\ActivityLogService;
use App\Services\DailySchedule;
use Illuminate\Support\Facades\DB;

class UpdateWorkScheduleUseCase
{
    public function __construct(
        private WorkScheduleRepositoryInterface $schedules,
        private ActivityLogService $log,
        private DailySchedule $daily,
    ) {}

    public function execute(array $hours): WorkSchedule
    {
        return DB::transaction(function () use ($hours) {
            $schedule = $this->schedules->get(forUpdate: true);
            $before = $schedule->hours();
            if ($before == $hours) {
                return $schedule;
            }

            $this->schedules->update($schedule, $hours);
            $this->daily->capture($schedule);
            $this->log->recordUpdated('work_schedule.updated', $schedule, $before, $schedule->hours());

            return $schedule;
        });
    }
}
