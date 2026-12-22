<?php

namespace App\UseCases;

use App\Interfaces\LeaveRepositoryInterface;
use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Models\EmployeeLeave;
use App\Models\User;
use App\Services\ActivityLogService;
use App\Services\LeaveAttachment;
use App\Services\WorkCalendar;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ManageLeave
{
    public function __construct(
        private LeaveRepositoryInterface $leaves,
        private WorkScheduleRepositoryInterface $schedules,
        private WorkCalendar $calendar,
        private ActivityLogService $log,
        private LeaveAttachment $attachments,
    ) {}

    public function preview(array $fields): array
    {
        $days = $this->days($fields);
        return [
            'effective'=>$this->effective($days),
            'excluded'=>(object) collect($days)->where('effective_working_day', false)
                ->mapWithKeys(fn ($day) => [$day['date']=>$day['holiday_name'] ?? 'Bukan hari kerja'])->all(),
        ];
    }

    private function effective(array $days): array
    {
        return array_column(array_filter($days, fn ($day) => $day['effective_working_day']), 'date');
    }

    private function days(array $fields): array
    {
        $days = [];
        foreach ($this->calendar->range($fields['start_date'],$fields['end_date']) as $date=>$day) {
            if ($day['effective_working_day'] === null) {
                throw ValidationException::withMessages(['start_date'=>"Kalender belum tersedia untuk $date."]);
            }
            $days[] = $day;
        }

        return $days;
    }

    public function execute(User $actor, array $fields, ?int $id = null): int
    {
        $file = isset($fields['attachment']) ? $this->attachments->store($fields['attachment']) : null;
        try {
            return DB::transaction(function () use ($actor,$fields,$id,$file) {
                $this->schedules->get(forUpdate: true);
                $leave = $id === null ? new EmployeeLeave() : $this->leaves->lock($id);
                if ($leave->cancelled_at || ($id !== null && (int) $fields['version'] !== $leave->version)) {
                    throw ValidationException::withMessages(['version'=>'Data sudah berubah atau dibatalkan. Muat ulang daftar.']);
                }
                $days = [];
                if (isset($fields['cancellation_reason'])) {
                    $action = 'cancelled';
                    $reason = $fields['cancellation_reason'];
                    $leave->cancelled_at = now('UTC');
                    $leave->cancelled_by = $actor->id;
                    $leave->cancellation_reason = $reason;
                } else {
                    $action = $id === null ? 'created' : 'updated';
                    $reason = $fields['change_reason'] ?? null;
                    if ($id === null) {
                        $leave->employee_id = $fields['employee_id'];
                        $leave->confirmed_by = $actor->id;
                        $leave->confirmed_at = now('UTC');
                    }
                    if (!$this->leaves->eligible($leave->employee_id)) {
                        throw ValidationException::withMessages(['employee_id'=>'Pilih karyawan aktif dengan profil lengkap.']);
                    }
                    $days = $this->days($fields);
                    $dates = $this->effective($days);
                    if (!$dates) {
                        throw ValidationException::withMessages(['start_date'=>'Rentang tidak memiliki hari kerja efektif.']);
                    }
                    foreach (array_chunk($dates, 400) as $chunk) {
                        $conflicts = $this->leaves->conflicts($leave->employee_id,$chunk,$id);
                        if ($conflicts) {
                            throw ValidationException::withMessages(['date'=>'Bentrok dengan absensi atau izin pada '.implode(', ', $conflicts).'.']);
                        }
                    }
                    $leave->fill($fields);
                    $leave->version = ($leave->version ?? 0) + 1;
                    $leave->duration = count($dates);
                    if ($file) {
                        $leave->attachment = $file;
                    }
                }
                $this->leaves->save($leave,$days,$actor,$action,$reason);
                if ($action !== 'updated' || array_diff_key($leave->getChanges(), ['version' => true])) {
                    $this->log->record('leave.'.$action,$leave,['version'=>$leave->version]);
                }

                return $leave->id;
            });
        } catch (\Throwable $error) {
            if ($file) {
                Storage::disk('local')->delete($file);
            }
            throw $error;
        }
    }
}
