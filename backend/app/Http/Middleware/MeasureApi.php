<?php

namespace App\Http\Middleware;

use App\Services\Monitoring\Metrics;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

final class MeasureApi
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->is('api/*') && config('monitoring.enabled')) {
            $request->attributes->set('monitor.start', hrtime(true));
        }

        return $next($request);
    }

    public function terminate(Request $request, Response $response): void
    {
        $start = $request->attributes->get('monitor.start');
        $request->attributes->remove('monitor.start');
        if (! $start) {
            return;
        }
        try {
            $ms = (int) ceil((hrtime(true) - $start) / 1000000);
            app(Metrics::class)->request($request, $response->getStatusCode(), $ms);
        } catch (Throwable) {
            // Never retry or report telemetry through the monitored pipeline.
        }
    }
}
