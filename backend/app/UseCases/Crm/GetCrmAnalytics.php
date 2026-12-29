<?php

namespace App\UseCases\Crm;

use App\Interfaces\CrmAnalyticsRepositoryInterface;
use App\Interfaces\TargetRepositoryInterface;
use App\Models\User;
use App\UseCases\Target\GetTargetProgressUseCase as Progress;
use Illuminate\Support\Facades\DB;

final class GetCrmAnalytics
{
    public function __construct(private CrmAnalyticsRepositoryInterface $repo, private TargetRepositoryInterface $targets) {}

    public function execute(User $actor, string $section, array $input): array
    {
        $f = new AnalyticsFilter($actor, $input);
        abort_if($f->target && ! $this->targets->visible($actor)->whereKey($f->target)->exists(), 404);
        $result = match ($section) {
            'overview' => $this->overview($f),
            'trends' => $this->trends($f),
            'customers' => $this->customers($f),
            'targets' => $this->targets($f, false),
            'productivity' => $this->productivity($f, $input),
            'upcoming' => $this->upcoming($f, $input['kind'] ?? 'tasks'),
            'activities' => ['records' => $this->events($f, false)->orderByDesc('activity_date')->orderByDesc('activity_time')->orderByDesc('id')->paginate($f->limit)],
        };

        return ['today' => $f->today, 'period' => $f->period, 'start_date' => $f->start->toDateString(), 'end_date' => $f->end->toDateString()] + $result;
    }

    private function overview(AnalyticsFilter $f): array
    {
        $row = $this->repo->tasks($f)->toBase()->selectRaw("COUNT(*) as total,
            COUNT(CASE WHEN status='completed' THEN 1 END) as completed,
            COUNT(CASE WHEN status='in_progress' THEN 1 END) as in_progress,
            COUNT(CASE WHEN status='todo' THEN 1 END) as pending,
            COUNT(CASE WHEN status!='completed' AND due_date < ? THEN 1 END) as overdue", [$f->today])->first();
        $stats = array_map('intval', (array) $row);
        $stats['completion_percentage'] = $row->total ? round(100 * $row->completed / $row->total, 2) : null;
        $follow = $this->repo->activities($f, true)->selectRaw('COUNT(*) as total, COUNT(CASE WHEN follow_up_date < ? THEN 1 END) as overdue', [$f->today])->first();
        $data = ['active_targets' => $this->repo->targets($f)->count(), 'tasks' => $stats,
            'activities' => $this->repo->activities($f)->count(), 'pending_follow_ups' => (int) $follow->total, 'overdue_follow_ups' => (int) $follow->overdue];
        if ($f->actor->role !== 'employee') {
            $data['active_customers'] = $this->repo->customers($f)->count();
        }

        return $data;
    }

    private function trends(AnalyticsFilter $f): array
    {
        $days = $f->start->diffInDays($f->end) + 1;
        $unit = $days <= 31 ? 'day' : ($days <= 93 ? 'week' : 'month');
        $length = $unit === 'month' ? 7 : 10;
        $counts = function ($query, $column) use ($length) {
            return $query->selectRaw("SUBSTR($column,1,$length) as bucket, COUNT(*) as amount")
                ->groupBy('bucket')->pluck('amount', 'bucket');
        };
        $events = $counts($this->repo->activities($f), 'activity_date');
        $done = $counts($this->repo->tasks($f)->where('status', 'completed')
            ->where('completed_at', '>=', $f->start)->where('completed_at', '<', $f->end->addDay())->toBase(), 'completed_at');
        $buckets = [];
        for ($day = $f->start; $day <= $f->end;) {
            $stop = match ($unit) {
                'month' => $day->endOfMonth()->startOfDay(),
                'week' => $day->addDays(6),
                default => $day,
            };
            $stop = $stop->min($f->end);
            $row = ['start' => $day->toDateString(), 'end' => $stop->toDateString(), 'activities' => 0, 'completed' => 0];
            do {
                $key = substr($day->toDateString(), 0, $length);
                $row['activities'] += (int) ($events[$key] ?? 0);
                $row['completed'] += (int) ($done[$key] ?? 0);
                $day = $unit === 'month' ? $stop->addDay() : $day->addDay();
            } while ($day <= $stop);
            $buckets[] = $row;
        }

        return ['bucket' => $unit, 'buckets' => $buckets];
    }

    private function customers(AnalyticsFilter $f): array
    {
        $categories = $this->repo->customers($f)->join('customer_categories as c', 'c.id', '=', 'customers.category_id')
            ->toBase()->selectRaw('c.id, c.name, COUNT(*) as total')->groupBy('c.id', 'c.name')->orderBy('c.name')->orderBy('c.id')->get();

        return ['categories' => $categories];
    }

    private function targets(AnalyticsFilter $f, bool $upcoming): array
    {
        $targets = $this->repo->targets($f)->select('id', 'code', 'title', 'end_date')
            ->with(['tasks' => fn ($q) => Progress::metrics($q)]);
        if ($upcoming) {
            $targets->whereBetween('end_date', [$f->today, $f->upcoming])
                ->where(fn ($q) => $q->whereDoesntHave('tasks')->orWhereHas('tasks', fn ($t) => $t->where('status', '!=', 'completed')))
                ->orderBy('end_date');
        }

        return ['records' => $targets->orderBy('id')->paginate($f->limit)->through(fn ($target) => $target->only('id', 'code', 'title') + ['end_date' => $target->getRawOriginal('end_date')] + Progress::summary($target->tasks))];
    }

    private function productivity(AnalyticsFilter $f, array $input): array
    {
        $tasks = $this->repo->tasks($f)->select('id', 'status', 'due_date');
        $assigned = DB::query()->fromSub($tasks, 't')->join('task_assignees as a', 'a.task_id', '=', 't.id')
            ->selectRaw("a.employee_id,COUNT(*) as assigned,
                COUNT(CASE WHEN t.status='completed' THEN 1 END) as completed,
                COUNT(CASE WHEN t.status!='completed' AND t.due_date < ? THEN 1 END) as overdue", [$f->today])
            ->groupBy('a.employee_id');
        $events = $this->repo->activities($f)->selectRaw('author_id, COUNT(*) as activities')->groupBy('author_id');
        $employees = $this->repo->employees($f);
        if ($f->target || $f->category) {
            $employees->whereHas('targetAssignments', fn ($q) => $q->whereNull('removed_at')
                ->whereIn('target_id', $this->repo->targets($f)->select('id')));
        }
        $rows = DB::query()->fromSub($employees->select('id', 'user_id', 'division_id', 'avatar'), 'e')
            ->join('users as u', 'u.id', '=', 'e.user_id')->join('divisions as d', 'd.id', '=', 'e.division_id')
            ->leftJoinSub($assigned, 'stats', 'stats.employee_id', '=', 'e.id')
            ->leftJoinSub($events, 'history', 'history.author_id', '=', 'e.user_id')
            ->selectRaw('e.id as employee_id,u.name,e.avatar,d.name as division,
                COALESCE(stats.assigned,0) as assigned,COALESCE(stats.completed,0) as completed,
                COALESCE(stats.overdue,0) as overdue,COALESCE(history.activities,0) as activities,
                ROUND(100.0*stats.completed/NULLIF(stats.assigned,0),2) as completion_percentage')
            ->orderBy(($input['sort'] ?? null) === 'name' ? 'u.name' : ($input['sort'] ?? 'completed'), $input['direction'] ?? 'desc')->orderBy('e.id')
            ->paginate($f->limit)->through(function ($row) {
                $row->avatar = $row->avatar ? basename($row->avatar) : null;
                if ($row->completion_percentage !== null) {
                    $row->completion_percentage = (float) $row->completion_percentage;
                }

                return $row;
            });

        return ['records' => $rows];
    }

    private function events(AnalyticsFilter $f, bool $followUps)
    {
        return $this->repo->activities($f, $followUps)->select('id', 'title', 'type', 'target_id', 'customer_id', 'task_id', 'activity_date', 'activity_time', 'follow_up_date');
    }

    private function upcoming(AnalyticsFilter $f, string $kind): array
    {
        if ($kind === 'targets') {
            return ['kind' => $kind] + $this->targets($f, true);
        }
        $follow = str_ends_with($kind, 'follow_ups');
        $date = $follow ? 'follow_up_date' : 'due_date';
        $query = $follow ? $this->events($f, true) : $this->repo->tasks($f)
            ->where('status', '!=', 'completed')->select('id', 'target_id', 'code', 'title', 'due_date', 'status')->toBase();
        if (str_starts_with($kind,'overdue_')) {
            $query->where($date,'<',$f->today);
        } else {
            $query->whereBetween($date,[$f->today, $f->upcoming]);
        }

        return ['kind' => $kind, 'records' => $query->orderBy($date)->orderBy('id')->paginate($f->limit)];
    }
}
