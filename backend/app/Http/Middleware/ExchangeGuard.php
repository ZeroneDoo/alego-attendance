<?php

namespace App\Http\Middleware;

use App\Services\ActivityLogService;
use App\Services\IdentityMode;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

class ExchangeGuard
{
    public function handle(Request $request, Closure $next)
    {
        $mode = IdentityMode::mode();
        abort_unless(hash_equals(config('identity.exchange'), (string) $request->header('X-Alego-Exchange'))
            && $request->header('X-Alego-Mode') === $mode
            && ($mode === 'credentials' || hash_equals(config('identity.client'), (string) $request->header('X-Alego-Client'))), 401);
        if ($request->is('api/auth/login')) {
            abort_if($mode === 'google', 403);
        }
        if ($request->is('api/internal/auth/google/*')) {
            abort_if($mode === 'credentials', 403);
        }

        if ($mode === 'hybrid' && $request->is('api/auth/login')) {
            $email = $request->input('email');
            if (is_string($email)) {
                $key = 'credentials:'.hash('sha256', strtolower(trim($email)));
                abort_if(RateLimiter::tooManyAttempts($key, 6), 429);
                RateLimiter::hit($key, 60);
            }
        }
        $response = $next($request);
        if (isset($key) && $response->isSuccessful()) {
            RateLimiter::clear($key);
        }
        if ($response->getStatusCode() === 401 && $request->is('api/auth/login', 'api/internal/auth/google/exchange')) {
            $source = $request->header('X-Alego-Monitor-Source');
            if (is_string($source) && preg_match('/\A[a-f0-9]{64}\z/', $source)) {
                $request->attributes->set('monitor.failure_source', $source);
            }
            app(ActivityLogService::class)->record('auth.failed', null, ['provider' => $request->is('api/auth/login') ? 'credentials' : 'google']);
        }

        return $response->header('Cache-Control', 'private, no-store');
    }
}
