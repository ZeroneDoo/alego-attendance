<?php

namespace App\UseCases\Attendance;

use App\Interfaces\CorrectionRepositoryInterface;
use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Models\Attendance;
use App\Models\User;
use App\Services\ActivityLogService;
use App\Services\DailySchedule;
use App\Services\LeaveDays;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CorrectAttendance
{
    public function __construct(
        private CorrectionRepositoryInterface $records,
        private WorkScheduleRepositoryInterface $schedules,
        private LeaveDays $leave,
        private DailySchedule $daily,
        private ActivityLogService $log,
    ) {}

    public function execute(User $actor, array $fields, ?int $id): Attendance
    {
        return DB::transaction(function () use ($actor,$fields,$id) {
            $schedule = $this->schedules->get(forUpdate: true);
            $record = $id === null ? new Attendance() : $this->records->lock($id);
            if ($id !== null && $record->version !== (int) $fields['version']) {
                abort(409, 'Absensi telah berubah. Muat ulang sebelum mengoreksi.');
            }
            $employee = $this->records->employee($record->employee_id ?? $fields['employee_id'], $id === null);
            $date = $record->attendance_date?->toDateString() ?? $fields['date'];
            $now = now(DailySchedule::ZONE);
            $in = $date.' '.$fields['check_in'];
            $out = isset($fields['check_out']) ? $date.' '.$fields['check_out'] : null;
            if ($in > $now->toDateTimeString() || ($out && $out > $now->toDateTimeString())) {
                throw ValidationException::withMessages(['date'=>'Waktu absensi tidak boleh di masa depan.']);
            }
            if ($out !== null && $out <= $in) {
                throw ValidationException::withMessages(['check_out'=>'Jam keluar harus setelah jam masuk.']);
            }
            if ($this->leave->category($employee->id,$date)) {
                throw ValidationException::withMessages(['date'=>"Batalkan izin aktif pada $date terlebih dahulu."]);
            }
            if (!$id && $this->records->exists($employee->id,$date)) {
                throw ValidationException::withMessages(['date'=>'Absensi sudah ada. Gunakan koreksi dari detail absensi.']);
            }
            $oldIn = $record->check_in_at?->toDateTimeString();
            $oldOut = $record->check_out_at?->toDateTimeString();
            $remove = $oldOut !== null && $out === null;
            if ($remove !== (bool) ($fields['remove_checkout'] ?? false)) {
                throw ValidationException::withMessages(['check_out'=>'Konfirmasi penghapusan jam keluar secara eksplisit.']);
            }
            if ($oldIn === $in && $oldOut === $out) {
                throw ValidationException::withMessages(['check_in'=>'Tidak ada perubahan jam absensi.']);
            }
            $action = match (true) {
                !$id => 'manual',
                $remove => 'remove_checkout',
                $oldIn !== $in && $oldOut !== $out => 'both',
                $oldIn !== $in => 'check_in',
                default => 'check_out',
            };
            $evidence = [];
            foreach (['in','out'] as $kind) {
                $manual = $kind === 'in' ? $record->manual : $record->manual_checkout;
                $captured = 'captured_'.$kind.'_at';
                if (!$manual && !$record->$captured) {
                    $record->$captured = $record->{'check_'.$kind.'_at'};
                }
                $evidence[$kind] = ['at'=>$record->$captured?->toDateTimeString()];
                foreach (['photo','latitude','longitude','address'] as $column) {
                    $attr = 'check_'.$kind.'_'.$column;
                    $evidence[$kind][$column] = $record->$attr;
                    if ($remove && $kind === 'out') {
                        $record->$attr = null;
                    }
                }
            }
            if (!$id) {
                $record->employee_id = $employee->id;
                $record->attendance_date = $date;
                $record->manual = true;
            } else {
                $record->corrected = true;
            }
            if ($remove) {
                $record->captured_out_at = null;
            }
            if (!$oldOut || !$out) {
                $record->manual_checkout = $out !== null;
            }
            $record->check_in_at = $in;
            $record->check_out_at = $out;
            $record->status = $out ? 'completed' : 'checked_in';
            $record->version = ($record->version ?? 0) + 1;
            $this->records->save($record, [
                'actor_id'=>$actor->id,'actor_name'=>$actor->name,'actor_role'=>$actor->role,
                'employee_name'=>$employee->user->name,'action'=>$action,'reason'=>$fields['reason'] ?? null,
                'before_in'=>$oldIn,'before_out'=>$oldOut,'after_in'=>$in,'after_out'=>$out,
                'evidence'=>json_encode($evidence, JSON_THROW_ON_ERROR),'occurred_at'=>$now,
            ]);
            if ($date === $now->toDateString()) {
                $this->daily->capture($schedule);
            }
            $this->log->record('attendance.corrected',$record,['action'=>$action,'version'=>$record->version]);

            return $record->refresh();
        });
    }
}
