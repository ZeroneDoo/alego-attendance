<?php

namespace App\UseCases\Target;

use App\Models\Task;
use Illuminate\Support\Collection;

final class GetTargetProgressUseCase
{
    public static function metrics($query)
    {
        return $query->select('tasks.id', 'tasks.target_id', 'tasks.parent_id', 'tasks.status')
            ->withExists(['activities as has_evidence' => fn ($q) => $q->forTaskTarget()]);
    }

    public static function describe(Task $task, Collection $children): array
    {
        $count = $children->count();
        $completed = $children->where('status', 'completed')->count();
        $evidence = $task->has_evidence || $children->contains('has_evidence', true);
        $missing = ! $task->parent_id && ! $evidence;

        return [
            'children_total' => $count, 'children_completed' => $completed,
            'has_activity' => $evidence, 'missing_activity' => $missing,
            'completion_eligible' => ! $missing && $completed === $count,
            'progress_percent' => $count ? 100 * $completed / $count : ($task->status === 'completed' ? 100 : 0),
        ];
    }

    public static function summary(Collection $graph): array
    {
        $groups = $graph->whereNotNull('parent_id')->groupBy('parent_id');
        $roots = $graph->whereNull('parent_id');
        $total = 0;
        $done = $roots->isNotEmpty();
        foreach ($roots as $root) {
            $state = self::describe($root, $groups->get($root->id, collect()));
            $total += $state['progress_percent'];
            $done = $done && $root->status === 'completed' && $state['completion_eligible'];
        }

        return [
            'progress_percent' => $roots->isEmpty() ? 0 : round($total / $roots->count(), 2),
            'status' => $done ? 'completed' : ($graph->contains(fn ($task) => $task->status !== 'todo') ? 'in_progress' : 'todo'),
        ];
    }

    public static function filter($query, string $status): void
    {
        $unfinished = fn ($q) => $q->where('status', '!=', 'completed');
        $started = fn ($q) => $q->where('status', '!=', 'todo');
        match ($status) {
            'todo' => $query->whereDoesntHave('tasks', $started),
            'completed' => $query->has('tasks')->whereDoesntHave('tasks', $unfinished),
            'in_progress' => $query->whereHas('tasks', $started)->whereHas('tasks',$unfinished),
        };
    }
}
