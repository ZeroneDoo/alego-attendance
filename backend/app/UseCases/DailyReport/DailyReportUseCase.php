<?php

namespace App\UseCases\DailyReport;

use App\Interfaces\DailyReportRepositoryInterface;
use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Models\Attendance;
use App\Models\DailyReport;
use App\Models\User;
use App\Models\WorkSchedule;
use App\Services\ActivityLogService;
use App\Services\DailySchedule;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class DailyReportUseCase
{
    public function __construct(private DailyReportRepositoryInterface $reports, private WorkScheduleRepositoryInterface $schedules, private DailySchedule $daily, private \App\Services\WorkCalendar $calendar, private ActivityLogService $log) {}

    public function owner(User $user): int
    {
        return $user->employee()->firstOrFail()->id;
    }

    private function timing(?string $date = null, ?WorkSchedule $schedule = null): array
    {
        $schedule ??= $this->schedules->get();
        $now = now(DailySchedule::ZONE);
        $today = $now->toDateString();
        $date ??= $today;
        if ($date > $today) {
            throw ValidationException::withMessages(['date' => 'Tanggal mendatang tidak tersedia.']);
        }
        $deadline = $this->daily->deadline($date, $today, $schedule);
        $status = ! $deadline ? 'unknown' : ($now->toDateTimeString() < $deadline ? 'pending' : 'missed');

        $working = $this->calendar->resolve($date)['effective_working_day'];

        return [[
            'obligation' => $working === null ? 'legacy' : ($working ? 'required' : 'optional'),
            'date' => $date,
            'timezone' => DailySchedule::ZONE,
            'server_now' => $now->toIso8601String(),
            'deadline_at' => $deadline ? str_replace(' ', 'T', $deadline).'+07:00' : null,
        ], $status];
    }

    private function checkedStatus(array $time, string $checked): string
    {
        return $time['obligation'] === 'optional' ? 'optional' : $checked;
    }

    private function state(int $employee, array $time, string $checked, ?DailyReport $report): array
    {
        $attendance = Attendance::where('employee_id', $employee)->where('attendance_date', $time['date'])->first();
        $in = $attendance?->check_in_at;
        $exempt = app(\App\Services\LeaveDays::class)->category($employee,$time['date']) !== null;
        if (!$in && $time['obligation'] === 'required') {
            $time['obligation'] = 'not_checked_in';
        }
        if ($exempt) {
            $time['obligation'] = 'exempt';
        }
        $open = !$exempt && $in && $checked === 'pending';

        return $time + [
            'manual' => (bool) $attendance?->manual,
            'corrected' => (bool) $attendance?->corrected,
            'has_checked_in' => (bool) $in,
            'check_in_at' => $in?->toIso8601String(),
            'check_out_at' => $attendance?->check_out_at?->toIso8601String(),
            'status' => $report ? 'submitted' : ($exempt ? 'exempt' : ($in ? $this->checkedStatus($time, $checked) : 'not_checked_in')),
            'can_submit' => $open && ! $report,
            'can_edit' => $open && $report,
            'restriction_reason' => $exempt ? 'exempt' : (! $in ? 'not_checked_in' : (! $open ? 'deadline_reached' : null)),
            'report' => $report,
        ];
    }

    public function detail(?int $owner, int $id): DailyReport
    {
        $report = $this->reports->reports($owner, ['account_status'=>'all'])->findOrFail($id);
        [$time, $checked] = $this->timing($report->report_date->toDateString());
        $state = $this->state($report->employee_id, $time, $checked, $report);
        $report->setAttribute('obligation', $state['obligation']);

        return $report;
    }

    public function today(User $user): array
    {
        $id = $this->owner($user);
        [$time,$status] = $this->timing();

        return $this->state($id, $time, $status, $this->reports->reports($id, ['date' => $time['date']])->first());
    }

    public function write(User $user, array $fields, ?int $id): DailyReport
    {
        return DB::transaction(function () use ($user, $fields, $id) {
            $schedule = $this->schedules->get(forUpdate: true);
            $owner = $this->owner($user);
            $existing = $id !== null ? $this->reports->reports($owner)->lockForUpdate()->findOrFail($id) : null;
            [$time,$checked] = $this->timing(schedule: $schedule);
            if ($existing && $existing->report_date->toDateString() !== $time['date']) {
                throw ValidationException::withMessages(['report' => 'Laporan sebelumnya hanya dapat dibaca.']);
            }
            $state = $this->state($owner, $time, $checked, $existing);
            if (! $state[$existing ? 'can_edit' : 'can_submit']) {
                if ($state['obligation'] === 'exempt') {
                    throw ValidationException::withMessages(['report'=>'Anda dibebaskan dari laporan hari ini.']);
                }
                throw ValidationException::withMessages(['report' => $state['has_checked_in'] ? 'Batas waktu laporan telah berakhir.' : 'Check-in terlebih dahulu.']);
            }
            $report = $existing ?? new DailyReport([
                'user_id' => $user->id,
                'employee_id' => $owner,
                'report_date' => $time['date'],
                'submitted_at' => $time['server_now'],
                'deadline_at_submission' => $time['deadline_at'],
            ]);
            $report->fill($fields);
            if ($existing && ! $report->isDirty()) {
                return $report;
            }
            $this->reports->save($report);
            $this->log->record($existing ? 'daily_report.updated' : 'daily_report.created', $report);

            return $report->refresh();
        });
    }

    public function monitor(array $filters): array
    {
        return DB::transaction(function () use ($filters) {
            [$time,$checked] = $this->timing($filters['date'] ?? null);
            $q = $this->reports->population($filters, $time['date'], $this->checkedStatus($time, $checked), $time['obligation']);
            $summary = array_fill_keys(['not_checked_in', 'pending', 'submitted', 'missed', 'unknown'], 0);
            if ($time['obligation'] === 'optional') {
                $summary['optional'] = 0;
            }
            $counts = (clone $q)->selectRaw('status, obligation, count(*) as total')
                ->groupBy('status', 'obligation')->get();
            $metrics = ['required'=>0, 'required_submitted'=>0, 'optional'=>0, 'optional_submitted'=>0, 'exempt'=>0];
            foreach ($counts as $row) {
                $n = (int) $row->total;
                $summary[$row->status] = ($summary[$row->status] ?? 0) + $n;
                if (isset($metrics[$row->obligation])) {
                    $metrics[$row->obligation] += $n;
                    if ($row->status === 'submitted' && $row->obligation !== 'exempt') {
                        $metrics[$row->obligation.'_submitted'] += $n;
                    }
                }
            }
            $metrics['percentage'] = $metrics['required']
                ? round(100 * $metrics['required_submitted'] / $metrics['required'], 2) : null;

            return $time + [
                'metrics' => $metrics,
                'summary' => $summary,
                'employees' => $q->orderBy('employee_id')->paginate($filters['per_page'] ?? 15, total: array_sum($summary)),
            ];
        });
    }
}
