<?php

namespace App\UseCases\Account;

use App\Interfaces\AccountRepositoryInterface;
use App\Models\Employee;
use App\Models\User;
use App\Services\ActivityLogService;
use App\Services\ApplicationSessions;
use App\Services\IdentityMode;
use App\Services\PrivilegedPassword;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\PersonalAccessToken;

class ManageAccounts
{
    private const PUBLIC_FIELDS = ['id', 'name', 'email', 'role', 'is_active'];

    public function __construct(private AccountRepositoryInterface $accounts, private ActivityLogService $audit, private ApplicationSessions $sessions) {}

    // Called inside the profile transaction. Lock in the same order as Google exchange.
    private function lockActor(User $actor): User
    {
        $this->accounts->serializeChanges();
        $current = User::lockForUpdate()->findOrFail($actor->id);
        abort_unless($current->is_active && $current->role === $actor->role && $current->managedRoles() && $current->profileReady() && ! $current->must_change_password, 403);
        $token = $actor->currentAccessToken();
        if ($token instanceof PersonalAccessToken && ! $current->tokens()->whereKey($token->id)->exists()) {
            abort(401);
        }

        return $current;
    }

    public function lockProfile(User $actor, string $id): Employee
    {
        $current = $this->lockActor($actor);
        $uid = Employee::whereKey($id)->value('user_id');
        $target = $this->accounts->visible($current)->where('role', 'employee')->lockForUpdate()->findOrFail($uid);

        return Employee::where('user_id', $target->id)->lockForUpdate()->findOrFail($id)->setRelation('user', $target);
    }

    public function registerProfile(User $actor, array $data): User
    {
        $current = $this->lockActor($actor);
        $fields = $this->identityFields($current, $data);
        $user = $this->accounts->register($fields);
        $this->audit->record('account.create', $user, ['role' => $user->role, 'is_active' => $user->is_active]);
        $this->invalidateCallbacks();

        return $user;
    }

    private function identityFields(User $actor, array $data, ?User $target = null): array
    {
        abort_unless(in_array($data['role'], $actor->managedRoles(), true), 403);
        $email = strtolower(trim($data['email']));
        abort_if(User::whereRaw('LOWER(TRIM(email)) = ?', [$email])->when($target, fn ($q) => $q->whereKeyNot($target->id))->exists(), 409);

        return ['name' => $data['name'], 'email' => $email, 'role' => $data['role'], 'is_active' => (bool) ($data['is_active'] ?? $target?->is_active ?? true)];
    }

    public function updateProfileIdentity(User $actor, User $target, array $data): void
    {
        $before = $this->snapshot($target);
        $fields = $this->identityFields($actor, $data, $target);
        $emailChanged = strtolower(trim($target->email)) !== $fields['email'];
        $target->fill($fields);
        if ($emailChanged) {
            $target->fill($this->resetIdentity($fields['email']));
        }
        if ($emailChanged || $target->isDirty('role')) {
            $target->hybrid_managed = true;
        }
        if (! $target->isDirty()) {
            return;
        }
        $target->saveOrFail();
        $this->sessions->revoke($target, 'employee.identity');
        $this->invalidateCallbacks();
        $this->audit->recordUpdated($emailChanged ? 'account.identity' : 'account.update', $target, $before, $this->snapshot($target));
    }

    public function profileStatusChanged(User $user): void
    {
        $this->sessions->revoke($user, 'employee.lifecycle');
        $this->invalidateCallbacks();
    }

    private function invalidateCallbacks(): void
    {
        DB::table('account_locks')->where('id', 1)->increment('revision');
    }

    private function resetIdentity(string $email): array
    {
        return ['email' => $email, 'google_subject' => null, 'google_linked_at' => null, 'email_verified_at' => null];
    }

    private function snapshot(User $user): array
    {
        return $user->only(self::PUBLIC_FIELDS) + ['google_linked' => $user->google_subject !== null, 'method' => IdentityMode::hybrid() ? IdentityMode::method($user->role) : config('identity.mode')];
    }

    public function recover(int $id, string $email, string $operator, ?string $replacement = null, bool $reset = false): bool|string
    {
        abort_unless(app()->runningInConsole() && IdentityMode::hybrid() === $reset && (! $reset || ! $replacement), 403);

        return DB::transaction(function () use ($id, $email, $operator, $replacement, $reset) {
            $this->accounts->serializeChanges();
            $user = User::where('role', 'super_admin')->lockForUpdate()->findOrFail($id);
            abort_unless(hash_equals($user->email, $email), 403);
            if (! $reset && $replacement === null && $user->is_active) {
                return false;
            }
            $before = $this->snapshot($user);
            if ($replacement !== null) {
                abort_unless(filter_var($replacement, FILTER_VALIDATE_EMAIL) && strlen($replacement) <= 100, 422);
                abort_if(User::whereRaw('LOWER(TRIM(email)) = ?', [strtolower($replacement)])->exists(), 409);
                $user->fill($this->resetIdentity($replacement));
            }
            $plain = $reset ? PrivilegedPassword::temporary($user) : null;
            $user->is_active = true;
            $user->saveOrFail();
            $this->sessions->revoke($user, 'recovery');
            DB::table('account_locks')->where('id', 1)->increment('revision');
            $this->audit->record('account.recover', $user, ['server_actor' => $operator, 'old' => $before, 'new' => $this->snapshot($user)]);

            return $plain ?? true;
        });
    }
}
