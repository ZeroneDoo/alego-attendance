<?php

namespace App\Interfaces;

use App\Models\Target;
use App\Models\TargetCategory;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface TargetRepositoryInterface
{
    public function index(User $actor, array $filters): LengthAwarePaginator;

    public function getById(User $actor, int $id, bool $lock = false): Target;

    public function categories(bool $includeArchived): array;

    public function category(int $id): TargetCategory;

    public function candidates(string $search): LengthAwarePaginator;

    public function save(Target $target, array $data): void;

    public function syncMembers(Target $target, array $ids, User $actor): array;
}
