<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\PersonalAccessToken;

final class ApplicationSessions
{
    public function __construct(private ActivityLogService $audit) {}

    // Caller holds the user lock until audit and session creation commit together.
    public function issue(User $user, string $provider): array
    {
        abort_unless(IdentityMode::allows($user, $provider), 401);
        $start = now()->startOfSecond();
        $end = $start->copy()->addHours(24);
        $sid = bin2hex(random_bytes(32));
        $grant = $user->createToken(IdentityMode::hybrid() ? 'hybrid:'.$provider : $provider, ['*'], $end);
        $grant->accessToken->forceFill([
            'session_hash' => hash('sha256', $sid),
            'encrypted_token' => Crypt::encryptString($grant->plainTextToken),
        ])->saveOrFail();
        $user->forceFill(['last_login_at' => $start])->saveOrFail();
        $this->audit->record('auth.login', $user, ['provider' => $provider, 'actor_id' => $user->id]);

        return ['sid' => $sid, 'expires' => $end->timestamp, 'user' => $user->only(['id', 'name', 'email', 'role', 'is_active']) + ['profile_ready' => $user->profileReady()]];
    }

    public function resolve(string $sid): array
    {
        $grant = PersonalAccessToken::where('session_hash', hash('sha256', $sid))->where('expires_at', '>', now())->first();
        abort_unless($grant && IdentityMode::accepts($grant), 401);

        return ['token' => Crypt::decryptString($grant->encrypted_token), 'expires' => $grant->expires_at->timestamp];
    }

    public function manage(User $actor, ?string $target): array
    {
        return DB::transaction(function () use ($actor, $target) {
            $user = User::lockForUpdate()->findOrFail($actor->id);
            $current = $actor->currentAccessToken();
            abort_unless($current instanceof PersonalAccessToken, 401);
            $grant = $user->tokens()->whereKey($current->id)->where('expires_at', '>', now())
                ->whereNotNull('session_hash')->lockForUpdate()->first();
            abort_unless($grant && IdentityMode::accepts($grant), 401);

            if ($target !== null) {
                abort_if($target === (string) $grant->id, 422);
                $this->revoke($user, 'self', $grant->id, $target === 'others' ? null : $target);
            }

            return $user->tokens()->whereNotNull('session_hash')->where('expires_at', '>', now())
                ->get()->filter(fn ($token) => IdentityMode::accepts($token->setRelation('tokenable', $user)))
                ->map(fn ($token) => ['id' => (string) $token->id, 'current' => $token->id === $grant->id])
                ->values()->all();
        });
    }

    public function revoke(User $user, string $reason, ?int $except = null, ?string $target = null): void
    {
        $tokens = $user->tokens();
        if ($except !== null) {
            $tokens->where('id', '!=', $except);
        }
        if ($target !== null) {
            $tokens->whereKey($target)->whereNotNull('session_hash');
        }
        $count = $tokens->delete();
        if ($count) {
            $this->audit->record('auth.revoked', $user, ['reason' => $reason, 'count' => $count]);
        }
    }

    public function logout(User $user): void
    {
        DB::transaction(function () use ($user) {
            if ($user->tokens()->whereKey($user->currentAccessToken()->getKey())->delete() === 1) {
                $this->audit->record('auth.logout',$user);
            }
        });
    }
}
