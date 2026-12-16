<?php

namespace App\Interfaces;

use App\Models\WorkSchedule;

interface WorkScheduleRepositoryInterface
{
    public function get(bool $forUpdate = false): WorkSchedule;

    public function update(WorkSchedule $schedule, array $hours): void;
}
