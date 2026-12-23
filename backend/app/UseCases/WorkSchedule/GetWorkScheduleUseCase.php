<?php

namespace App\UseCases\WorkSchedule;

use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Models\WorkSchedule;

class GetWorkScheduleUseCase
{
    public function __construct(private WorkScheduleRepositoryInterface $schedules) {}

    public function execute(): WorkSchedule
    {
        return $this->schedules->get();
    }
}
