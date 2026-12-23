<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active || ! in_array($user->role, $roles, true)) {
            return response()->json([
                'success' => false,
                'message' => 'Kamu tidak memiliki akses',
                'data' => null,
            ], 403);
        }

        if ($user->must_change_password && !$request->routeIs('identity','password.change')) {
            return response()->json(['success'=>false,'code'=>'PASSWORD_REQUIRED','message'=>'Ganti kata sandi terlebih dahulu.'],403);
        }

        if (! $request->routeIs('identity') && ! $user->profileReady()) {
            return response()->json(['success' => false, 'message' => 'Profil belum lengkap atau diarsipkan.',
                'code' => 'PROFILE_INCOMPLETE', 'data' => null], 403);
        }

        return $next($request);
    }
}
