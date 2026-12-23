<?php

namespace App\UseCases\DailyReport;

use App\Interfaces\DailyReportRepositoryInterface;
use App\Models\DailyReport;
use App\Models\DailyReportNote;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class ReportNoteUseCase
{
    public function __construct(private DailyReportRepositoryInterface $reports, private ActivityLogService $log) {}

    private function report(User $user, int $id): DailyReport
    {
        $owner = $user->role === 'employee' ? $user->employee()->firstOrFail()->id : null;

        return $this->reports->reports($owner, ['account_status' => 'all'])->withoutEagerLoads()->findOrFail($id);
    }

    public function listing(User $user, int $id, int $limit)
    {
        return $this->report($user, $id)->notes()->with('author')->orderBy('id')->paginate($limit);
    }

    public function write(User $user, int $id, ?int $noteId, ?string $text): ?DailyReportNote
    {
        return DB::transaction(function () use ($user, $id, $noteId, $text) {
            $notes = $this->report($user, $id)->notes();
            if ($noteId === null) {
                $note = $notes->create(['user_id' => $user->id, 'note' => $text]);
                $event = 'created';
            } else {
                $note = $notes->lockForUpdate()->findOrFail($noteId);
                abort_unless((int) $note->user_id === $user->id, 403);
                if ($text === null) {
                    $note->delete();
                    $event = 'deleted';
                } else {
                    if ($note->note === $text) {
                        return $note->load('author');
                    }
                    $note->update(['note' => $text]);
                    $event = 'updated';
                }
            }
            $this->log->record('daily_report_note.'.$event, $note, ['daily_report_id' => $id]);

            return $text === null ? null : $note->load('author');
        });
    }
}
