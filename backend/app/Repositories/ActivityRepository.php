<?php

namespace App\Repositories;

use App\Interfaces\ActivityRepositoryInterface;
use App\Models\Activity;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

class ActivityRepository implements ActivityRepositoryInterface
{
    public function visible(User $actor, array $filters = []): Builder
    {
        $employee = $actor->role === 'employee' ? $actor->employee->id : null;
        $target = function ($q) use ($employee, $filters) {
            if ($employee) {
                $q->whereHas('members', fn ($m) => $m->where('employee_id', $employee));
            }
            if (isset($filters['target_id'])) {
                $q->whereKey($filters['target_id']);
            }
            if (isset($filters['customer_id'])) {
                $q->where('customer_id', $filters['customer_id']);
            }
        };
        $query = Activity::with(['target:id,customer_id,revision,archived_at', 'assignment.target:id,customer_id,revision,archived_at',
            'assignment.employee:id,user_id,avatar', 'assignment.employee.user:id,name', 'attachments',
            'creator:id,name', 'creator.employee:id,user_id,avatar', 'task:id,deleted_at', 'customer:id,archived_at',
        ])->where(function ($q) use ($target, $filters, $employee) {
            $q->whereHas('target', $target)
                ->orWhere(fn ($legacy) => $legacy->whereNull('target_id')
                    ->whereHas('assignment', fn ($assignment) => $assignment->whereHas('target', $target)
                        ->where(fn ($link) => $link->whereNull('activities.task_id')
                            ->orWhereExists(fn ($task) => $task->selectRaw('1')->from('tasks')
                                ->whereColumn('tasks.id', 'activities.task_id')
                                ->whereColumn('tasks.target_id', 'target_assignments.target_id')))));
            if (!isset($filters['target_id']) && !isset($filters['task_id'])) {
                $q->orWhere(fn ($direct) => $direct->whereNull('target_id')->whereNull('target_assignment_id')->whereNull('task_id')
                    ->whereIn('customer_id', \App\Models\Customer::select('id')
                        ->when($employee, fn ($c) => $c->whereNull('archived_at'))
                        ->when($filters['customer_id'] ?? null, fn ($c, $id) => $c->whereKey($id))));
            }
        });
        foreach (['type', 'task_id'] as $key) {
            if (isset($filters[$key])) {
                $query->where($key, $filters[$key]);
            }
        }
        return $query->when($filters['created_by'] ?? null, fn ($q, $id) => $q->where(fn ($author) =>
            $author->where('created_by', $id)->orWhere(fn ($legacy) => $legacy->whereNull('created_by')
                ->whereHas('assignment.employee', fn ($e) => $e->where('user_id', $id)))))
            ->when($filters['from'] ?? null, fn ($q, $date) => $q->where('activity_date', '>=', $date))
            ->when($filters['to'] ?? null, fn ($q, $date) => $q->where('activity_date', '<=', $date.' 23:59:59'));
    }

    public function index($limit = 10, ?int $employeeId = null)
    {
        return Activity::with('assignment.target', 'assignment.employee.user:id,name')
            ->when($employeeId !== null, fn ($q) => $q->whereHas('assignment.target.members',
                fn ($members) => $members->where('employee_id', $employeeId)))
            ->latest()->paginate($limit);
    }

    public function getById(string $id)
    {
        return Activity::with('assignment.target', 'assignment.employee.user')->findOrFail($id);
    }

    public function store(array $data)
    {
        return Activity::create($data);
    }

    public function update(array $data, string $id)
    {
        $activity = Activity::findOrFail($id);

        $activity->fill($data);

        if ($activity->isDirty()) {
            $activity->save();
        }

        return $activity;
    }

    public function delete(string $id)
    {
        $activity = Activity::findOrFail($id);

        return $activity->delete();
    }
}
