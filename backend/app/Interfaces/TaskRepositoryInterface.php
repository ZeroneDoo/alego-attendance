<?php

namespace App\Interfaces;

use App\Models\Target;
use App\Models\Task;
use Illuminate\Support\Collection;

interface TaskRepositoryInterface
{
    public function read(Target $target, ?int $id, bool $trash): array;

    public function task(Target $target, int $id, bool $trash = false): Task;

    public function graph(Target $target): Collection;

    public function sync(Task $task, array $data, int $actor): array;

    public function checkMembers(Target $target, array $ids): void;

    public function position(Task $task, array $neighbors = []): int;

    public function duplicate(Task $source, int $actor): Task;
}
