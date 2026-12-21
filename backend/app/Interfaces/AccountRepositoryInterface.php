<?php

namespace App\Interfaces;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

interface AccountRepositoryInterface
{
    public function visible(User $actor): Builder;

    public function serializeChanges(): void;

    public function register(array $fields): User;
}
