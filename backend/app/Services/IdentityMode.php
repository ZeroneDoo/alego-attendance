<?php

namespace App\Services;

use App\Models\User;

final class IdentityMode
{
    public static function mode(): string
    {
        $mode = config('identity.mode');
        abort_unless(in_array($mode, ['credentials', 'dual', 'google', 'hybrid'], true)
            && strlen((string) config('identity.exchange')) >= 32
            && ($mode === 'credentials' || preg_match('/^[a-zA-Z0-9.-]+\.apps\.googleusercontent\.com$/D', (string) config('identity.client'))), 503);

        return $mode;
    }

    public static function hybrid(): bool
    {
        return config('identity.mode') === 'hybrid';
    }

    public static function method(string $role): string
    {
        return match ($role) {
            'super_admin' => 'credentials',
            'operator', 'admin', 'employee' => 'google',
            default => 'denied',
        };
    }

    public static function allows(User $user, string $provider): bool
    {
        $mode = self::mode();
        if ($mode === 'hybrid' && ! array_key_exists('must_change_password', $user->getAttributes())) {
            return false;
        }
        if (! $user->is_active || self::method($user->role) === 'denied') {
            return false;
        }
        if ($user->must_change_password && (! $user->password_expires_at?->isFuture() || $provider !== 'credentials')) {
            return false;
        }
        if ($user->role === 'admin' && ! $user->profileReady()) {
            return false;
        }
        if ($mode !== 'hybrid' && $user->hybrid_managed) {
            if ($mode === 'dual' && self::method($user->role) === 'google' && $provider === 'google') {
                return true;
            }

            return false;
        }

        return match ($mode) {
            'dual' => in_array($provider, ['credentials', 'google'], true),
            'hybrid' => self::method($user->role) === $provider,
            default => $mode === $provider,
        };
    }

    public static function accepts($token): bool
    {
        if (!$token->tokenable?->is_active) {
            return false;
        }

        if (self::hybrid()) {
            return $token->expires_at && $token->session_hash && $token->tokenable
                && $token->name === 'hybrid:'.self::method($token->tokenable->role)
                && self::allows($token->tokenable, substr($token->name, 7));
        }

        if (str_starts_with($token->name, 'hybrid:')) {
            return false;
        }
        if ($token->tokenable?->hybrid_managed) {
            return $token->expires_at && $token->session_hash && self::allows($token->tokenable, $token->name);
        }

        return match (config('identity.mode')) {
            'google' => $token->name === 'google' && $token->expires_at !== null,
            'credentials' => $token->name !== 'google',
            'dual' => true,
            default => false,
        };
    }
}
