<?php

namespace App\Repositories;

use App\Interfaces\AccountRepositoryInterface;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\QueryException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

class AccountRepository implements AccountRepositoryInterface
{
    public function visible(User $actor): Builder
    {
        return User::whereIn('role', $actor->managedRoles());
    }

    public function serializeChanges(): void
    {
        // Include recovery and creation, even if no active administrator exists.
        DB::table('account_locks')->where('id', 1)->lockForUpdate()->firstOrFail();
    }

    public function register(array $fields): User
    {
        abort_unless(in_array($fields['role'], ['admin', 'employee'], true), 403);
        try {
            return User::create([
                'name' => $fields['name'], 'email' => $fields['email'], 'role' => $fields['role'],
                'password' => null, 'is_active' => $fields['is_active'] ?? true,
            ]);
        } catch (UniqueConstraintViolationException) {
            abort(409);
        } catch (QueryException) {
            // Database exceptions can contain the password hash in SQL bindings.
            throw new \RuntimeException('Account registration failed.');
        }
    }
}
