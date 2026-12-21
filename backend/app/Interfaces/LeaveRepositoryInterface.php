<?php

namespace App\Interfaces;

use App\Models\EmployeeLeave;
use App\Models\User;

interface LeaveRepositoryInterface
{
    public function page(User $actor, array $filters): array;

    public function find(User $actor, int $id): object;

    public function detail(User $actor, int $id): array;

    public function eligible(int $employee): bool;

    public function lock(int $id): EmployeeLeave;

    public function conflicts(int $employee, array $dates, ?int $except): array;

    public function save(EmployeeLeave $leave, array $days, User $actor, string $action, ?string $reason): void;
}
