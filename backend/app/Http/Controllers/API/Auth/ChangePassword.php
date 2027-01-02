<?php

namespace App\Http\Controllers\API\Auth;

use App\Classes\ApiResponseClass as Api;
use App\Interfaces\AccountRepositoryInterface;
use App\Models\User;
use App\Services\ActivityLogService;
use App\Services\ApplicationSessions;
use App\Services\IdentityMode;
use App\Services\PrivilegedPassword;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

final class ChangePassword
{
    public function __invoke(Request $request, AccountRepositoryInterface $accounts, ActivityLogService $audit, ApplicationSessions $sessions)
    {
        abort_unless(IdentityMode::hybrid() || (IdentityMode::mode() === 'dual' && $request->user()->currentAccessToken()->name === 'credentials' && Schema::hasColumn('users', 'must_change_password')), 403);
        $input = $request->validate(['current_password' => 'required|string', 'password' => 'required|string|min:8|confirmed|different:current_password']);
        $value = $input['password'];
        if (strlen($value) > 72 || str_contains($value, chr(0))) {
            throw ValidationException::withMessages(['password' => 'Maksimal 72 byte tanpa karakter NUL.']);
        }
        DB::transaction(function () use ($accounts, $request, $input, $value, $audit, $sessions) {
            $accounts->serializeChanges();
            $actor = $request->user();
            $user = User::lockForUpdate()->findOrFail($actor->id);
            abort_unless(IdentityMode::allows($user, 'credentials') && $user->tokens()->whereKey($actor->currentAccessToken()->id)->lockForUpdate()->first(), 401);
            if (! PrivilegedPassword::matches($input['current_password'], $user)) {
                throw ValidationException::withMessages(['current_password' => 'Kata sandi saat ini salah.']);
            }
            $user->forceFill(['password' => Hash::make($value), 'password_changed_at' => now(), 'password_expires_at' => null,
                'must_change_password' => false, 'hybrid_managed' => IdentityMode::hybrid()])->saveOrFail();
            $sessions->revoke($user, 'password', $actor->currentAccessToken()->id);
            $audit->record('auth.password.changed', $user);
        });

        return Api::sendResponse(null, 'Kata sandi diperbarui.')->header('Cache-Control','private, no-store');
    }
}
