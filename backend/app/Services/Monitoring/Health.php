<?php

namespace App\Services\Monitoring;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

final class Health
{
    private function probe(callable $operation): string
    {
        try {
            return $operation() ? 'healthy' : 'unavailable';
        } catch (Throwable) {
            return 'unavailable';
        }
    }

    public function read(): array
    {
        $result = ['laravel' => 'healthy', 'database' => $this->probe(fn () => DB::selectOne('select 1 as ok')->ok == 1),
            'scheduler' => 'unknown', 'heartbeat_age_seconds' => null, 'cache' => 'unknown', 'private_storage' => 'unknown'];
        try {
            $stamp = DB::table('monitor_state')->where('id', 1)->value('heartbeat');
            if ($stamp && $stamp <= now()->timestamp) {
                $age = now()->timestamp - $stamp;
                $result['heartbeat_age_seconds'] = $age;
                $result['scheduler'] = $age > config('monitoring.heartbeat_seconds') ? 'unavailable' : ($age > 120 ? 'degraded' : 'healthy');
            }
        } catch (Throwable) {
        }
        if (in_array(config('cache.default'), ['file', 'database', 'redis', 'memcached'], true)) {
            try {
                $probe = Cache::get('monitoring:heartbeat');
                if (is_int($probe) && $probe <= now()->timestamp) {
                    $result['cache'] = now()->timestamp - $probe <= 180 ? 'healthy' : 'degraded';
                } elseif ($result['scheduler'] === 'healthy') {
                    $result['cache'] = 'degraded';
                }
            } catch (Throwable) {
                $result['cache'] = 'unavailable';
            }
        }
        if (config('filesystems.disks.local.driver') === 'local') {
            $result['private_storage'] = $this->probe(function () {
                $path = Storage::disk('local')->path('');

                return is_dir($path) && is_readable($path) && is_writable($path);
            });
        }

        return $result;
    }
}
