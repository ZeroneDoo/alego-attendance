<?php

namespace App\Repositories;

use App\Interfaces\TaskRepositoryInterface;
use App\Models\Target;
use App\Models\Task;
use App\UseCases\Target\GetTargetProgressUseCase as Progress;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class TaskRepository implements TaskRepositoryInterface
{
    public function graph(Target $target): Collection
    {
        return Progress::metrics($target->tasks())->get()->keyBy('id');
    }

    public function read(Target $target, ?int $id, bool $trash): array
    {
        $query = $target->tasks()->with(['assignees:id,user_id', 'assignees.user:id,name', 'labels'])
            ->withCount([
                'activities' => fn ($q) => $q->forTaskTarget($target->id),
                'activities as attachments_count' => fn ($q) => $q->forTaskTarget($target->id)
                    ->join('activity_attachments', 'activity_attachments.activity_id', '=', 'activities.id'),
            ]);
        if ($trash) {
            $query->onlyTrashed();
        }
        if ($id) {
            $query->with(['activities' => fn ($q) => $q->forTaskTarget($target->id)
                ->select('id', 'task_id', 'title', 'description', 'activity_date', 'created_at')->orderBy('id')]);
        }
        $graph = $target->tasks->keyBy('id');
        $children = $graph->whereNotNull('parent_id')->groupBy('parent_id');
        $present = function (Task $task) use ($target, $graph, $children, $trash) {
            $data = $task->toArray();
            $data['assignees'] = $task->assignees->map(fn ($e) => ['id' => $e->id, 'name' => $e->user->name]);
            $data['labels'] = $task->labels->map->only(['id', 'name', 'color']);
            $data['deadline_warning'] = $target->end_date && $task->due_date > $target->end_date->toDateString();

            return $data + ($trash ? [] : Progress::describe($graph->get($task->id), $children->get($task->id, collect())));
        };
        $result = $id ? $present($query->findOrFail($id)) : $query->orderBy('parent_id')->orderBy('status')
            ->orderBy('position')->orderBy('id')->paginate(30)->through($present);

        return ['revision' => $target->revision, $id ? 'task' : 'records' => $result];
    }

    public function task(Target $target, int $id, bool $trash = false): Task
    {
        $q = $target->tasks();
        if ($trash) {
            $q->onlyTrashed();
        }

        return $q->lockForUpdate()->findOrFail($id);
    }

    public function checkMembers(Target $target, array $ids): void
    {
        $ids = array_unique($ids);
        if ($ids && $target->members()->whereIn('employee_id', $ids)
            ->whereHas('employee', fn ($q) => $q->complete()->whereHas('user', fn ($u) => $u->where('role', 'employee')->where('is_active', true)))
            ->count() !== count($ids)) {
            throw ValidationException::withMessages(['assignee_ids' => 'Semua penerima harus menjadi anggota Target aktif.']);
        }
    }

    public function sync(Task $task, array $data, int $actor): array
    {
        $changes = [];
        if (isset($data['assignee_ids'])) {
            $ids = $data['assignee_ids'];
            $this->checkMembers($task->target, $ids);
            $result = $task->assignees()->syncWithPivotValues($ids, ['target_id' => $task->target_id, 'assigned_by' => $actor, 'assigned_at' => now()]);
            if ($result['attached'] || $result['detached']) {
                $changes['assignees_changed'] = true;
            }
        }
        if (isset($data['label_ids'])) {
            $ids = $data['label_ids'];
            if ($task->target->labels()->whereIn('id', $ids)->count() !== count($ids)) {
                throw ValidationException::withMessages(['label_ids' => 'Label harus berasal dari Target ini.']);
            }
            $result = $task->labels()->syncWithPivotValues($ids, ['target_id' => $task->target_id]);
            if ($result['attached'] || $result['detached']) {
                $changes['labels_changed'] = true;
            }
        }

        return $changes;
    }

    public function position(Task $task, array $neighbors = []): int
    {
        $scope = Task::where('target_id', $task->target_id)->where('parent_id', $task->parent_id)->where('status', $task->status)
            ->when($task->exists, fn ($q) => $q->whereKeyNot($task->id));
        $before = $neighbors['before_id'] ?? null;
        $after = $neighbors['after_id'] ?? null;
        if (! $before && ! $after) {
            $max = (int) $scope->max('position');
            if ($task->exists && ! $task->isDirty(['status','parent_id']) && $task->position > $max) {
                return $task->position;
            }
            if ($max < PHP_INT_MAX - 1024) {
                return $max + 1024;
            }
        }
        $rows = $scope->orderBy('position')->orderBy('id')->get(['id', 'position']);
        $index = $before ? $rows->search(fn ($r) => $r->id == $before) : $rows->count();
        if ($after && ! $before) {
            $left = $rows->search(fn ($r) => $r->id == $after);
            $index = $left === false ? false : $left + 1;
        }
        abort_if($index === false || ($after && $rows->get($index - 1)?->id != $after), 409, 'Urutan berubah atau kelompok berbeda.');
        $lo = $rows->get($index - 1)?->position ?? 0;
        $hi = $rows->get($index)?->position;
        if ($task->exists && ! $task->isDirty(['status','parent_id']) && $task->position > $lo && ($hi === null || $task->position < $hi)) {
            return $task->position;
        }
        if ($hi === null && $lo < PHP_INT_MAX - 1024) {
            return $lo + 1024;
        }
        if ($hi !== null && $hi - $lo > 1) {
            return $lo + intdiv($hi - $lo, 2);
        }
        foreach ($rows as $i => $row) {
            $row->forceFill(['position' => ($i + 1) * 1024])->saveOrFail();
        }

        return $index * 1024 + 512;
    }

    public function duplicate(Task $source, int $actor): Task
    {
        $source->load(['labels:id', 'children' => fn ($q) => $q->orderBy('position')->orderBy('id'), 'children.labels:id']);
        $copy = function (Task $original, ?int $parent, int $position) use ($actor) {
            $new = new Task;
            $new->forceFill($original->only(['title', 'description', 'priority', 'target_id']) +
                ['created_by' => $actor, 'parent_id' => $parent, 'status' => 'todo', 'position' => $position])->saveOrFail();
            $new->labels()->attach($original->labels->modelKeys(), ['target_id' => $new->target_id]);

            return $new;
        };
        $slot = new Task;
        $slot->forceFill(['target_id' => $source->target_id, 'parent_id' => $source->parent_id, 'status' => 'todo']);
        $root = $copy($source, $source->parent_id, $this->position($slot));
        foreach ($source->children as $i => $child) {
            $copy($child,$root->id,($i + 1) * 1024);
        }

        return $root;
    }
}
