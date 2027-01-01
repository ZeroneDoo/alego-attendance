<?php

namespace App\UseCases\Activity;

use App\Interfaces\ActivityRepositoryInterface;
use App\Interfaces\TargetRepositoryInterface;
use App\Interfaces\TaskRepositoryInterface;
use App\Models\Activity;
use App\Models\Customer;
use App\Models\Task;
use App\Models\User;
use App\Services\ActivityLogService;
use App\Services\PrivateAttachment;
use App\UseCases\Target\GetTargetProgressUseCase;
use App\UseCases\Target\ManageTasks;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

final class ManageActivity
{
    public function __construct(
        private ActivityRepositoryInterface $activities,
        private TargetRepositoryInterface $targets,
        private TaskRepositoryInterface $tasks,
        private ManageTasks $workflow,
        private ActivityLogService $audit,
        private PrivateAttachment $files,
    ) {}

    public function execute(User $user, array $data, ?int $id = null, bool $delete = false): array
    {
        $old = $id ? $this->activities->visible($user)->findOrFail($id) : null;
        $taskId = $old?->task_id ?? $data['task_id'] ?? null;
        $targetId = $old?->target_id ?? $old?->assignment?->target_id ?? $data['target_id'] ?? null;
        $customerId = $old?->customer_id ?? $data['customer_id'] ?? null;
        if ($taskId && !$targetId) {
            $targetId = Task::findOrFail($taskId)->target_id;
        }
        if (!$targetId && !$customerId) {
            throw ValidationException::withMessages(['customer_id'=>'Pilih pelanggan, Target atau tugas.']);
        }
        if (!empty($data['complete_task']) && !$taskId) {
            throw ValidationException::withMessages(['complete_task'=>'Pilih tugas untuk diselesaikan.']);
        }
        $stored = [];
        try {
            return DB::transaction(function () use ($user, $data, $id, $delete, $targetId, $customerId, $taskId, &$stored) {
                $target = $targetId ? $this->targets->getById($user, $targetId, true) : null;
                if ($target) {
                    abort_if($target->archived_at || (int) ($data['revision'] ?? 0) !== (int) $target->revision,
                        409, 'Target diarsipkan atau versi berubah. Muat ulang.');
                    if ($customerId && $target->customer_id != $customerId) {
                        throw ValidationException::withMessages(['customer_id'=>'Pelanggan tidak sesuai dengan Target.']);
                    }
                } else {
                    Customer::whereNull('archived_at')
                        ->activityContext($user)
                        ->lockForUpdate()->findOrFail($customerId);
                }
                $task = $taskId ? $target->tasks()->lockForUpdate()->findOrFail($taskId) : null;
                $activity = $id ? $this->activities->visible($user)->lockForUpdate()->findOrFail($id) : new Activity();
                if (!$id) {
                    $activity->created_by = $user->id;
                    $activity->customer_id = $target ? null : $customerId;
                    $activity->target_id = $target?->id;
                    $activity->task_id = $task?->id;
                } else {
                    abort_unless(($activity->created_by ?? $activity->assignment?->employee?->user_id) == $user->id, 403);
                }

                if ($delete) {
                    $activity->deleted_by = $user->id;
                    $activity->saveOrFail();
                    $activity->deleteOrFail();
                } else {
                    $activity->updated_by = $user->id;
                    $activity->fill(Arr::only($data, ['title','description','type','activity_date','activity_time',
                        'outcome','follow_up_date','follow_up_notes']))->saveOrFail();
                    $this->attachments($activity, $data, $user, $stored);
                }
                $result = ['activity_id'=>$activity->id];
                if (!empty($data['complete_task'])) {
                    $result += $this->workflow->execute($user, $target->id, $task->id, 'move',
                        ['revision'=>$target->revision, 'status'=>'completed']
                        + array_intersect_key($data, ['before_id'=>true,'after_id'=>true]));
                } elseif ($target) {
                    $changed = $task ? $this->workflow->reconcile($target, [$task->parent_id ?? $task->id], $user) : [];
                    $target->revision++;
                    $target->saveOrFail();
                    $result += ['revision'=>$target->revision, 'automatic'=>$changed,
                        'target'=>GetTargetProgressUseCase::summary($this->tasks->graph($target))];
                }
                $uploads = count($data['attachments'] ?? []);
                $removals = count($data['remove_attachment_ids'] ?? []);
                if (! $id || $delete || $uploads || $removals || array_diff_key($activity->getChanges(), ['updated_by'=>true, 'updated_at'=>true])) {
                    $this->audit->record('activity.'.($delete ? 'deleted' : ($id ? 'updated' : 'created')), $activity,
                        ['target_id'=>$target?->id, 'task_id'=>$task?->id, 'automatic'=>$result['automatic'] ?? [],
                            'uploads'=>$uploads, 'removals'=>$removals]);
                }
                return $result;
            });
        } catch (Throwable $error) {
            if ($stored) {
                Storage::disk('local')->delete($stored);
            }
            throw $error;
        }
    }

    private function attachments(Activity $activity, array $data, User $user, array &$stored): void
    {
        $remove = $data['remove_attachment_ids'] ?? [];
        $uploads = $data['attachments'] ?? [];
        if (!$remove && !$uploads) {
            return;
        }
        $existing = $activity->attachments()->lockForUpdate()->get();
        $removed = $existing->whereIn('id', $remove);
        if ($removed->count() !== count($remove) || $existing->count() - count($remove) + count($uploads) > 5) {
            throw ValidationException::withMessages(['attachments'=>'Pilihan tidak valid atau melebihi lima lampiran.']);
        }
        foreach ($removed as $file) {
            $file->deleteOrFail();
            DB::afterCommit(static function () use ($file) {
                try {
                    Storage::disk('local')->delete($file->path);
                } catch (Throwable) {
                    logger()->warning('Pembersihan lampiran tertunda.', ['attachment_id'=>$file->id]);
                }
            });
        }
        foreach ($uploads as $upload) {
            $stored[] = $path = $this->files->store($upload, 'activities');
            $activity->attachments()->create(['path'=>$path, 'mime'=>$upload->getMimeType(),
                'size'=>$upload->getSize(), 'uploaded_by'=>$user->id]);
        }
    }
}
