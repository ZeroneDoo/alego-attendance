<?php

namespace App\Services\Monitoring;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Throwable;

final class Metrics
{
    public const LIMITS = [50, 100, 250, 500, 750, 1000, 1500, 2000, 3000, 5000, 10000];

    private function key(string $value): string
    {
        return hash_hmac('sha256', $value, config('app.key'));
    }

    public function request(Request $request, int $status, int $ms): void
    {
        $bucket = now()->startOfMinute()->timestamp;
        if ($marker = $request->attributes->get('monitor.failure_source')) {
            $source = $this->key('source:'.$marker);
            DB::table('monitor_failures')->upsert([compact('bucket', 'source') + ['hits' => 1]], ['bucket', 'source'], ['hits' => DB::raw('hits+1')]);
        }
        if ($request->is('api/internal/*', 'api/auth/login', 'api/monitoring', 'api/monitoring/*', 'api/telemetry/*', 'api/health', 'api/up', 'api/assets/*', 'api/static/*')) {
            return;
        }
        $route = $request->route()?->uri() ?? 'unmatched';
        $method = $request->method();
        if (! in_array($method, ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], true)) {
            $method = 'OTHER';
        }
        $bin = 'overflow';
        foreach (self::LIMITS as $limit) {
            if ($ms <= $limit) {
                $bin = 'b'.$limit;
                break;
            }
        }
        $values = ['hits' => 1, 'elapsed_ms' => $ms, $bin => 1];
        if ($status >= 500) {
            $values['server_errors'] = 1;
        } elseif ($status >= 400) {
            $values['client_errors'] = 1;
        } elseif ($status >= 200 && $status < 300) {
            $values['success'] = 1;
        }
        $updates = [];
        foreach ($values as $field => $amount) {
            $updates[$field] = DB::raw($field.' + '.(int) $amount);
        }
        DB::table('monitor_requests')->upsert([compact('bucket', 'route', 'method') + $values], ['bucket', 'route', 'method'], $updates);
    }

    public function view(User $user): void
    {
        if (! config('monitoring.enabled')) {
            return;
        }
        try {
            $now = now();
            $seen = $now->timestamp;
            DB::table('monitor_visits')->upsert([[
                'bucket' => $now->startOfHour()->timestamp, 'visitor' => $this->key('visitor:'.$user->id),
                'role' => $user->role, 'views' => 1, 'last_seen' => $seen,
            ]], ['bucket', 'visitor', 'role'], ['views' => DB::raw('views+1'), 'last_seen' => DB::raw("CASE WHEN last_seen < $seen THEN $seen ELSE last_seen END")]);
        } catch (Throwable) {
            // A telemetry outage must not break navigation.
        }
    }

    public static function totals(): string
    {
        $columns = ['hits', 'elapsed_ms', 'success', 'client_errors', 'server_errors', 'overflow'];
        foreach (self::LIMITS as $limit) {
            $columns[] = 'b'.$limit;
        }

        return implode(',', array_map(fn ($c) => "SUM($c) AS $c", $columns));
    }

    public static function summary(object $row): array
    {
        $n = (int) $row->hits;
        $rank = (int) ceil($n * .95);
        $p95 = null;
        if ($n) {
            foreach (self::LIMITS as $limit) {
                $rank -= (int) $row->{'b'.$limit};
                if ($rank <= 0) {
                    $p95 = $limit;
                    break;
                }
            }
        }

        return ['requests' => $n, 'success' => (int) $row->success, 'client_errors' => (int) $row->client_errors,
            'server_errors' => (int) $row->server_errors, 'error_percent' => $n ? round(100 * ($row->client_errors + $row->server_errors) / $n, 2) : null,
            'average_ms' => $n ? round($row->elapsed_ms / $n, 2) : null, 'p95_ms' => $p95, 'p95_overflow' => $n > 0 && $p95 === null];
    }
}
