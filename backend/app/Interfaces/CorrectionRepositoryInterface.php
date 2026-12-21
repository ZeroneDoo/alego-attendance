<?php

namespace App\Interfaces;

use App\Models\Attendance;
use App\Models\Employee;
use App\Models\User;

interface CorrectionRepositoryInterface
{
    public function lock(int $id): Attendance;

    public function employee(int $id, bool $creating): Employee;

    public function exists(int $employee, string $date): bool;

    public function save(Attendance $record, array $event): void;

    public function page(User $user, array $filters): array;

    public function find(User $user, int $id): array;
}
