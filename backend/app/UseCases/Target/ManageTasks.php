<?php

namespace App\UseCases\Target;

use App\Interfaces\TargetRepositoryInterface;
use App\Interfaces\TaskRepositoryInterface;
use App\Models\Target;
use App\Models\Task;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ManageTasks
{
    public function __construct(private TargetRepositoryInterface $targets, private TaskRepositoryInterface $tasks,
        private ActivityLogService $audit) {}

    public function execute(User $actor, int $targetId, ?int $itemId, string $operation, array $input): array
    {
        return DB::transaction(function () use ($actor, $targetId, $itemId, $operation, $input) {
            $target = $this->targets->getById($actor, $targetId, true);
            abort_if($target->archived_at, 409, 'Target telah diarsipkan.');
            abort_if((int) $input['revision'] !== (int) $target->revision, 409, 'Versi Target berubah. Muat ulang.');
            $target->revision++;
            if (in_array($operation, ['label', 'label.update', 'label.delete'], true)) {
                $label = $operation === 'label' ? $target->labels()->make()
                    : $target->labels()->lockForUpdate()->findOrFail($itemId);
                if ($label->exists) {
                    abort_unless($actor->role === 'admin'
                        || $target->created_by == $actor->id || $label->created_by == $actor->id, 403);
                } else {
                    $label->created_by = $actor->id;
                }
                if ($operation === 'label.delete') {
                    $label->tasks()->detach();
                    $this->audit->record('label.deleted', $label, ['target_id' => $targetId]);
                    $label->deleteOrFail();
                } else {
                    try {
                        $label->forceFill(['name' => $input['name'], 'name_key' => Str::lower(Str::squish($input['name'])),
                            'color' => $input['color']])->saveOrFail();
                    } catch (UniqueConstraintViolationException) {
                        $this->invalid('name', 'Label sudah ada dalam Target ini.');
                    }
                    if ($label->wasRecentlyCreated || array_diff_key($label->getChanges(), ['updated_at' => true])) {
                        $this->audit->record($label->wasRecentlyCreated ? 'label.created' : 'label.updated', $label, ['target_id' => $targetId]);
                    }
                }
                $target->saveOrFail();

                return ['id' => $label->id, 'revision' => $target->revision];
            }

            $task = $itemId ? $this->tasks->task($target, $itemId, $operation === 'restore') : $target->tasks()->make();
            $this->authorize($actor, $target, $task, $operation);
            $originalParent = $task->parent_id;
            $links = [];
            $previous = $task->status;
            switch ($operation) {
                case 'create':
                case 'update':
                    if (! $itemId) {
                        $task->created_by = $actor->id;
                        $task->status = 'todo';
                        $task->parent_id = $input['parent_id'] ?? null;
                        if ($task->parent_id) {
                            $this->parent($target, $task, (int) $task->parent_id);
                        }
                        $task->position = $this->tasks->position($task);
                    }
                    $task->forceFill(Arr::only($input, ['title', 'description', 'priority', 'start_date', 'due_date']));
                    if ($task->due_date && $task->start_date && $task->due_date < $task->start_date) {
                        $this->invalid('due_date', 'Tenggat mendahului tanggal mulai.');
                    }
                    $task->saveOrFail();
                    $links = $this->tasks->sync($task, $input, $actor->id);
                    break;
                case 'assign':
                    $links = $this->tasks->sync($task, $input, $actor->id);
                    break;
                case 'duplicate':
                    $task = $this->tasks->duplicate($task, $actor->id);
                    break;
                case 'hierarchy':
                    $parent = $input['parent_id'];
                    if (($task->parent_id === null) === ($parent === null)) {
                        $this->invalid('parent_id', 'Gunakan konversi antara tugas utama dan subtugas.');
                    }
                    if ($parent) {
                        $this->parent($target, $task, (int) $parent);
                    }
                    $task->parent_id = $parent;
                    $task->position = $this->tasks->position($task);
                    $task->saveOrFail();
                    break;
                case 'move':
                    $this->move($target, $task, $actor, $input);
                    break;
                case 'delete':
                    $this->trash($task, $actor);
                    break;
                case 'restore':
                    $this->restore($target, $task);
                    break;
                default: abort(404);
            }
            $affected = [];
            if (! in_array($operation, ['update', 'assign'], true)) {
                $roots = array_unique(array_filter([$originalParent, $task->parent_id,
                    ! $task->parent_id && in_array($operation, ['hierarchy', 'restore'], true) ? $task->id : null]));
                $affected = $this->reconcile($target, $roots, $actor);
            }
            $target->saveOrFail();
            $logChange = $operation === 'move'
                ? $previous !== $task->status || $affected
                : !in_array($operation, ['update', 'assign'], true) || $links || array_diff_key($task->getChanges(), ['updated_at'=>true]);
            if ($logChange) {
                $this->audit->record('task.'.$operation, $task, $links + [
                    'target_id' => $target->id, 'revision' => $target->revision, 'subtask' => $task->parent_id !== null,
                    'previous_status' => $previous, 'previous_parent' => $originalParent, 'automatic' => $affected,
                    'changes' => ['old' => ['status' => $previous], 'new' => ['status' => $task->status]],
                ]);
            }

            return ['id' => $task->id, 'revision' => $target->revision, 'automatic' => $affected,
                'warnings' => $target->end_date && $task->due_date > $target->end_date->toDateString()
                    ? ['Tenggat tugas melewati tenggat Target.'] : [],
                'target' => GetTargetProgressUseCase::summary($this->tasks->graph($target))];
        });
    }

    private function authorize(User $actor, Target $target, Task $task, string $operation): void
    {
        if ($actor->role === 'admin') {
            return;
        }
        $creator = $task->created_by == $actor->id;
        $editor = $creator || $target->created_by == $actor->id || $task->assignees()->whereKey($actor->employee->id)->exists();
        $permitted = match ($operation) {
            'create','duplicate' => true,
            'assign','update','hierarchy','move' => $editor,
            'delete','restore' => $creator,
            default => false,
        };
        abort_unless($permitted, 403);
    }

    private function invalid(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => $message]);
    }

    private function parent(Target $target, Task $task, int $id): void
    {
        if (! $target->tasks()->whereKey($id)->whereNull('parent_id')->exists() || $task->id == $id
            || ($task->exists && $task->children()->withTrashed()->exists())) {
            $this->invalid('parent_id', 'Pilih tugas utama lain dalam Target yang sama. Tugas beranak tidak dapat menjadi subtugas.');
        }
    }

    private function move(Target $target, Task $task, User $actor, array $data): void
    {
        $status = $data['status'];
        if (! $task->parent_id) {
            $graph = $this->tasks->graph($target);
            $children = $graph->where('parent_id', $task->id);
            $state = GetTargetProgressUseCase::describe($graph[$task->id], $children);
            if ($children->isNotEmpty() && $state['completion_eligible'] && $status !== 'completed') {
                $this->invalid('status', 'Buka kembali subtugas terlebih dahulu.');
            }
            if ($status === 'completed' && ! $state['completion_eligible']) {
                $this->invalid('status', 'Selesaikan semua subtugas dan tautkan minimal satu aktivitas.');
            }
            if ($status === 'todo' && $children->contains(fn ($c) => $c->status !== 'todo')) {
                $this->invalid('status', 'Subtugas sudah berjalan.');
            }
        }
        $this->setStatus($task, $status, $actor, $data);
    }

    private function setStatus(Task $task, string $status, User $actor, array $neighbors = []): void
    {
        if ($task->status !== $status) {
            if ($task->status === 'completed') {
                $this->tasks->checkMembers($task->target, $task->assignees()->pluck('employees.id')->all());
            }
            $task->status = $status;
            $task->completed_at = $status === 'completed' ? now() : null;
            $task->completed_by = $status === 'completed' ? $actor->id : null;
        }
        $task->position = $this->tasks->position($task, $neighbors);
        $task->saveOrFail();
    }

    // Called while holding the Target lock, also reusable after linking evidence in 5.4.
    public function reconcile(Target $target, array $ids, User $actor): array
    {
        if (! $ids) {
            return [];
        }
        $graph = $this->tasks->graph($target);
        $changed = [];
        foreach ($ids as $id) {
            $root = $graph->get($id);
            if (! $root || $root->parent_id) {
                continue;
            }
            $children = $graph->where('parent_id', $id);
            $state = GetTargetProgressUseCase::describe($root, $children);
            $next = $root->status;
            if ($children->isNotEmpty() && $state['completion_eligible']) {
                $next = 'completed';
            } elseif (($root->status === 'completed' && ! $state['completion_eligible']) ||
                ($root->status === 'todo' && $children->contains(fn ($c) => $c->status !== 'todo'))) {
                $next = 'in_progress';
            }
            if ($next !== $root->status) {
                $this->setStatus($root, $next, $actor);
                $changed[] = ['id' => $id, 'status' => $next];
            }
        }

        return $changed;
    }

    private function trash(Task $task, User $actor): void
    {
        $batch = (string) Str::uuid();
        Task::where('target_id', $task->target_id)
            ->where(fn ($q) => $q->whereKey($task->id)->orWhere('parent_id', $task->id))
            ->update(['deleted_at' => now(), 'deleted_by' => $actor->id, 'deletion_batch' => $batch]);
    }

    private function restore(Target $target, Task $task): void
    {
        if ($task->parent_id && ! $target->tasks()->whereKey($task->parent_id)->whereNull('parent_id')->exists()) {
            $this->invalid('parent_id', 'Pulihkan tugas utama terlebih dahulu.');
        }
        $group = $target->tasks()->onlyTrashed()->where('deletion_batch', $task->deletion_batch)
            ->where(fn ($q) => $q->whereKey($task->id)->orWhere('parent_id', $task->id))
            ->with('assignees:id')->orderBy('position')->orderBy('id')->get();
        $this->tasks->checkMembers($target, $group->flatMap(fn ($item) => $item->assignees->modelKeys())->all());
        $next = [];
        foreach ($group as $item) {
            $scope = $item->parent_id.':'.$item->status;
            $next[$scope] ??= $this->tasks->position($item);
            $item->forceFill(['deleted_by' => null, 'deletion_batch' => null, 'position' => $next[$scope]]);
            $next[$scope] += 1024;
            $item->restore();
        }
    }
}
