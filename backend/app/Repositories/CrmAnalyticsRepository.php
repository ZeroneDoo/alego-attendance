<?php

namespace App\Repositories;

use App\Interfaces\ActivityRepositoryInterface;
use App\Interfaces\CrmAnalyticsRepositoryInterface;
use App\Interfaces\TargetRepositoryInterface;
use App\Models\Customer;
use App\Models\Employee;
use App\Models\Task;
use App\UseCases\Crm\AnalyticsFilter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;

final class CrmAnalyticsRepository implements CrmAnalyticsRepositoryInterface
{
    public function __construct(private TargetRepositoryInterface $targets, private ActivityRepositoryInterface $activity) {}

    public function employees(AnalyticsFilter $filter): Builder
    {
        return $this->people($filter, $this->targets->eligible());
    }

    private function people(AnalyticsFilter $filter, Builder $query): Builder
    {
        return $query->when($filter->employee, fn ($q, $id) => $q->whereKey($id))
            ->when($filter->division, fn ($q, $id) => $q->where('employees.division_id', $id));
    }

    private function visible(AnalyticsFilter $filter): Builder
    {
        return $this->targets->visible($filter->actor)
            ->when($filter->target, fn ($q, $id) => $q->whereKey($id))
            ->when($filter->category, fn ($q, $id) => $q->where('category_id', $id));
    }

    public function targets(AnalyticsFilter $filter): Builder
    {
        return $this->visible($filter)->whereNull('archived_at')
            ->when($filter->employee || $filter->division, fn ($q) => $q->whereHas('members',
                fn ($m) => $m->whereIn('employee_id', $this->employees($filter)->select('id'))));
    }

    public function tasks(AnalyticsFilter $filter): Builder
    {
        return Task::whereNull('parent_id')->whereIn('target_id', $this->targets($filter)->select('id'))
            ->when($filter->employee || $filter->division, fn ($q) => $q->whereHas('assignees',
                fn ($a) => $a->whereIn('employees.id', $this->employees($filter)->select('id'))));
    }

    public function customers(AnalyticsFilter $filter): Builder
    {
        return Customer::whereNull('customers.archived_at')->where('customers.status', 'active')
            ->when($filter->employee || $filter->division || $filter->target || $filter->category,
                fn ($q) => $q->whereIn('customers.id', $this->targets($filter)->select('customer_id')));
    }

    public function activities(AnalyticsFilter $filter, bool $followUps = false): Query
    {
        $visible = $this->activity->visible($filter->actor)->withoutEagerLoads()
            ->select(['id', 'title', 'type', 'activity_date', 'activity_time', 'follow_up_date', 'customer_id', 'task_id', 'target_id', 'target_assignment_id', 'created_by']);
        $events = DB::query()->fromSub($visible, 'a')
            ->leftJoin('target_assignments as legacy', 'legacy.id', '=', 'a.target_assignment_id')
            ->leftJoin('employees as author', 'author.id', '=', 'legacy.employee_id')
            ->select('a.id', 'a.title', 'a.type', 'a.activity_date', 'a.activity_time', 'a.follow_up_date', 'a.customer_id', 'a.task_id')
            ->selectRaw('COALESCE(a.target_id,legacy.target_id) as target_id, COALESCE(a.created_by,author.user_id) as author_id');
        $query = DB::query()->fromSub($events, 'events');
        if ($filter->employee || $filter->division) {
            $authors = $followUps ? $this->employees($filter) : $this->people($filter, Employee::query());
            $query->whereIn('author_id', $authors->select('user_id'));
        }
        if ($filter->target || $filter->category) {
            $query->whereIn('target_id', $this->visible($filter)->select('id'));
        }
        if (! $followUps) {
            return $query->where('activity_date', '>=', $filter->start->toDateString())
                ->where('activity_date', '<', $filter->end->addDay()->toDateString());
        }

        return $query->whereNotNull('follow_up_date')
            ->where(fn ($q) => $q->whereNull('target_id')->orWhereIn('target_id', $this->visible($filter)->whereNull('archived_at')->select('id')))
            ->where(fn ($q) => $q->whereNull('customer_id')->orWhereIn('customer_id', Customer::whereNull('archived_at')->select('id')))
            ->where(fn ($q) => $q->whereNull('task_id')->orWhereIn('task_id',Task::select('id')));
    }
}
