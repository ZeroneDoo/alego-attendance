<?php

namespace App\Repositories;

use App\Interfaces\AuthRepositoryInterface;
use App\Models\User;
use App\Services\ApplicationSessions;
use App\Services\IdentityMode;
use App\Services\PrivilegedPassword;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthRepository implements AuthRepositoryInterface
{
    public function __construct(private ApplicationSessions $sessions) {}

    public function login(array $credentials)
    {
        return DB::transaction(function () use ($credentials) {
            $matches = User::lockForUpdate()->whereRaw('LOWER(TRIM(email)) = ?', [strtolower(trim($credentials['email']))])->limit(2)->get();
            $user = $matches->count() === 1 ? $matches->first() : null;

            $password = $credentials['password'];
            $hash = $user?->password;
            if (! $hash) {
                Hash::make(bin2hex(random_bytes(24)));
            }
            if (! $user || ! PrivilegedPassword::matches($password, $user) || ! IdentityMode::allows($user, 'credentials')) {
                throw ValidationException::withMessages(['email' => ['Email atau password salah']]);
            }

            return $this->sessions->issue($user, 'credentials');
        });
    }

    public function logout()
    {
        $this->sessions->logout(auth()->user());
    }

    public function me()
    {
        $user = auth()->user();
        if ($user->must_change_password) {
            return $user->only(['id', 'name', 'email', 'role', 'is_active']) + ['profile_ready' => true, 'must_change_password' => true];
        }
        $ready = $user->profileReady();
        if (! $ready || $user->role === 'operator') {
            return $user->only(['id', 'name', 'email', 'role', 'is_active']) + ['profile_ready' => $ready];
        }

        $identity = $user->withoutRelations();
        if ($user->role === 'employee') {
            $identity->load('employee.division');
        } else {
            $identity->setRelation('employee', null);
        }
        $data = $identity->toArray() + ['profile_ready' => $ready];
        if ($user->role === 'super_admin' && array_key_exists('must_change_password', $user->getAttributes())) {
            $data['can_change_password'] = in_array($user->currentAccessToken()?->name, ['credentials', 'hybrid:credentials'], true);
        }

        return $data;
    }
}
