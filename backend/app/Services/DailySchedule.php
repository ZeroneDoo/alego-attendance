<?php

namespace App\Services;

use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Models\WorkSchedule;
use Illuminate\Support\Facades\DB;

class DailySchedule
{
    public const ZONE = 'Asia/Jakarta';

    public function __construct(private WorkScheduleRepositoryInterface $schedules) {}

    public function capture(?WorkSchedule $locked = null): void
    {
        $schedule = $locked ?? $this->schedules->get(forUpdate: true);
        DB::table('daily_schedule_snapshots')->upsert([['schedule_date' => now(self::ZONE)->toDateString(), 'start_time' => $schedule->start_time, 'end_time' => $schedule->end_time]], ['schedule_date'], ['start_time', 'end_time']);
    }

    public function deadline(string $date, string $today, WorkSchedule $schedule): ?string
    {
        $end = $date === $today ? $schedule->end_time : DB::table('daily_schedule_snapshots')->where('schedule_date', $date)->value('end_time');

        return $end ? "$date $end" : null;
    }
}
