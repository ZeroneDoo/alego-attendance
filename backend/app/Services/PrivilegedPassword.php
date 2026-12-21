<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;

final class PrivilegedPassword
{
    public static function temporary(User $user): string
    {
        $plain = bin2hex(random_bytes(24));
        $user->forceFill(['password' => Hash::make($plain), 'must_change_password' => true,
            'password_expires_at' => now()->addDay(), 'password_changed_at' => null, 'hybrid_managed' => true,
            'google_subject' => null, 'google_linked_at' => null, 'email_verified_at' => null]);

        return $plain;
    }

    public static function matches(string $value, User $user): bool
    {
        return $user->password && strlen($value) <= 72 && ! str_contains($value, chr(0)) && Hash::check($value, $user->password);
    }
}
