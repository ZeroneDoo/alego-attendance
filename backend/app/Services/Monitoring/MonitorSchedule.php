<?php

namespace App\Services\Monitoring;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

final class MonitorSchedule
{
    private const ALERTS = [
        'failed_login' => ['warning', 'Ambang gagal masuk per sumber tercapai'],
        'server_error' => ['critical', 'Proporsi respons 5xx melewati ambang'],
        'latency' => ['warning', 'Latensi p95 melewati ambang'],
        'volume' => ['warning', 'Volume melebihi pola historis'],
        'heartbeat' => ['critical', 'Heartbeat scheduler terlambat'],
    ];

    public function tick(): void
    {
        if (! config('monitoring.enabled')) {
            return;
        }
        DB::transaction(function () {
            $state = DB::table('monitor_state')->where('id', 1)->lockForUpdate()->first();
            $now = now()->timestamp;
            $end = intdiv($now, 60) * 60;
            if (! $state || $state->heartbeat >= $end) {
                return;
            }
            $start = $end - 300;
            $row = DB::table('monitor_requests')->whereBetween('bucket', [$start, $end - 1])->selectRaw(Metrics::totals())->first();
            $metrics = Metrics::summary($row);
            $enough = $metrics['requests'] >= config('monitoring.minimum_requests');
            $history = [];
            for ($i = 1; $i <= max(1, min(29, config('monitoring.baseline_days'))); $i++) {
                $history[] = [$start - 86400 * $i, $end - 86400 * $i - 1];
            }
            $historyRows = DB::table('monitor_requests')->where(function ($q) use ($history) {
                foreach ($history as $bounds) {
                    $q->orWhereBetween('bucket', $bounds);
                }
            })->selectRaw('bucket,SUM(hits) AS hits')->groupBy('bucket')->get();
            $samples = [];
            foreach ($history as [$from,$to]) {
                $hits = $historyRows->whereBetween('bucket', [$from, $to])->sum('hits');
                if ($hits > 0) {
                    $samples[] = $hits;
                }
            }
            $conditions = [
                'failed_login' => DB::table('monitor_failures')->select('source')->whereBetween('bucket', [$start, $end - 1])->groupBy('source')->havingRaw('SUM(hits) >= ?', [config('monitoring.failed_logins')])->exists(),
                'server_error' => $enough && 100 * $metrics['server_errors'] > config('monitoring.server_error_percent') * $metrics['requests'],
                'latency' => $enough && ($metrics['p95_overflow'] || $metrics['p95_ms'] > config('monitoring.p95_ms')),
                'volume' => $enough && count($samples) >= max(1, config('monitoring.minimum_days')) && $metrics['requests'] > config('monitoring.volume_multiplier') * array_sum($samples) / count($samples),
                'heartbeat' => $now - ($state->heartbeat ?? $state->started) > config('monitoring.heartbeat_seconds'),
            ];
            foreach ($conditions as $category => $triggered) {
                $last = DB::table('monitor_alerts')->where('category', $category)->orderByDesc('last_seen')->first();
                if (! $triggered) {
                    if ($last && ! $last->resolved_at) {
                        DB::table('monitor_alerts')->where('id', $last->id)->update(['resolved_at' => $now]);
                    }

                    continue;
                }
                if ($last && (! $last->resolved_at || $last->resolved_at + config('monitoring.cooldown_seconds') > $now)) {
                    DB::table('monitor_alerts')->where('id', $last->id)->update(['last_seen' => $now, 'resolved_at' => null, 'occurrences' => $last->occurrences + 1]);
                } else {
                    [$severity,$summary] = self::ALERTS[$category];
                    DB::table('monitor_alerts')->insert(compact('category', 'severity', 'summary') + ['opened_at' => $now, 'last_seen' => $now, 'occurrences' => 1]);
                }
            }
            DB::table('monitor_state')->where('id', 1)->update(['heartbeat' => $now]);
        }, 3);

        try {
            Cache::put('monitoring:heartbeat', now()->timestamp, 300);
        } catch (Throwable) {
            // Cache outages must not prevent the database heartbeat.
        }
    }

    public function prune(): void
    {
        $before = now()->subDays(30)->timestamp;
        foreach (['monitor_requests' => 'bucket', 'monitor_failures' => 'bucket', 'monitor_visits' => 'bucket', 'monitor_alerts' => 'last_seen'] as $table => $column) {
            for ($i = 0; $i < 10; $i++) {
                if (DB::table($table)->where($column, '<', $before)->orderBy($column)->limit(500)->delete() < 500) {
                    break;
                }
            }
        }
    }
}
