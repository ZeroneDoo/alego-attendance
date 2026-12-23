<?php

namespace App\UseCases\WorkSchedule;

use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Interfaces\CalendarRepositoryInterface;
use App\Services\ActivityLogService;
use App\Services\DailySchedule;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ManageCalendar
{
    public function __construct(
        private \App\Services\LeaveDays $leaveDays,
        private CalendarRepositoryInterface $calendar,
        private WorkScheduleRepositoryInterface $schedules,
        private ActivityLogService $log,
    ) {}

    public function weekly(array $days): void
    {
        sort($days);
        DB::transaction(function () use ($days) {
            $schedule = $this->schedules->get(forUpdate: true);
            $today = now(DailySchedule::ZONE)->toDateString();
            $before = $this->calendar->days($today);
            if ($days !== $before) {
                $this->calendar->setDays($today, $days);
                $this->leaveDays->protectCalendar($today);
                $this->log->record('work_schedule.weekly_updated', $schedule, compact('today', 'before', 'days'));
            }
        });
    }

    public function holiday(?int $id, ?array $fields): int
    {
        return DB::transaction(function () use ($id, $fields) {
            $schedule = $this->schedules->get(forUpdate: true);
            $today = now(DailySchedule::ZONE)->toDateString();
            $before = $id === null ? null : $this->calendar->lock($id);
            if (($before['date'] ?? $today) < $today || ($fields['date'] ?? $today) < $today) {
                throw ValidationException::withMessages(['date' => 'Tanggal yang telah berlalu tidak dapat diubah.']);
            }
            if ($fields !== null) {
                $other = $this->calendar->holiday($fields['date']);
                if ($other && $other->id !== $id) {
                    throw ValidationException::withMessages(['date' => 'Tanggal tersebut sudah terdaftar.']);
                }
                if ($before && !array_diff_assoc($fields, $before)) {
                    return $id;
                }
            }
            $event = $id === null ? 'created' : ($fields === null ? 'deleted' : 'updated');
            $holiday = $this->calendar->save($id, $fields);
            $this->leaveDays->protectCalendar($today, array_filter([$before['date'] ?? null,$fields['date'] ?? null]));
            $this->log->record('work_schedule.holiday_'.$event, $schedule, [
                'holiday_id' => $holiday, 'before' => $before, 'after' => $fields === null ? null : $fields + ($before ?? []),
            ]);

            return $holiday;
        });
    }
}
