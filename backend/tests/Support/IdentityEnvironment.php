<?php

namespace Tests\Support;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Bootstrap\LoadConfiguration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Queue;
use RuntimeException;

final class IdentityEnvironment
{
    public static function boot(string $kernel): Application
    {
        $mysql = getenv('ALEGO_TEST_MYSQL') === '1';
        $app = require __DIR__.'/../../bootstrap/app.php';
        if ($app->configurationIsCached() || (!$mysql && !extension_loaded('pdo_sqlite'))) {
            throw new RuntimeException('Uncached testing configuration and PDO driver required.');
        }

        $root = sys_get_temp_dir().'/alego-test-'.bin2hex(random_bytes(12));
        if (!mkdir($root, 0700)) {
            throw new RuntimeException('Cannot isolate test storage.');
        }
        $app->useEnvironmentPath($root)->useStoragePath($root.'/storage');
        $app->afterBootstrapping(LoadConfiguration::class, function ($app) use ($mysql) {
            if (!$app->environment('testing')) {
                throw new RuntimeException('Testing environment required.');
            }
            $config = $app['config'];
            $driver = $mysql ? 'mysql' : 'sqlite';
            $connection = $mysql ? $config->get('database.connections.mysql') : [
                'driver' => 'sqlite', 'database' => ':memory:', 'foreign_key_constraints' => true,
            ];
            if ($mysql && (!getenv('ALEGO_TEST_MYSQL_UUID') || $connection['driver'] !== 'mysql'
                || $connection['url'] || $connection['unix_socket'] || isset($connection['read']) || isset($connection['write'])
                || $connection['host'] !== '127.0.0.1' || !in_array((string) $connection['port'], ['19361', '19363'], true)
                || !preg_match('/^alego_attendance_test_[a-f0-9]{12}$/D', $connection['database']))) {
                throw new RuntimeException('Unverified MySQL test destination.');
            }
            $config->set([
                'app.key' => 'base64:'.base64_encode(random_bytes(32)),
                'database.default' => $driver,
                'database.connections' => [$driver => $connection],
                'cache.default' => 'array', 'session.driver' => 'array',
                'queue.default' => 'sync', 'mail.default' => 'array',
                'filesystems.default' => 'local', 'logging.default' => 'null',
                'services.attendance_geocoding.url' => null,
            ]);
        });
        $app->make($kernel)->bootstrap();
        Http::preventStrayRequests();
        Mail::fake();
        Notification::fake();
        Queue::fake();

        if ($mysql) {
            $active = DB::selectOne('SELECT DATABASE() AS db, @@port AS port, VERSION() AS version, @@server_uuid AS uuid');
            if ($active->uuid !== getenv('ALEGO_TEST_MYSQL_UUID') || $active->db !== DB::getDatabaseName()
                || (string) $active->port !== (string) DB::connection()->getConfig('port') || !str_starts_with($active->version, '8.')) {
                throw new RuntimeException('MySQL test identity mismatch.');
            }
        } elseif (DB::getDriverName() !== 'sqlite' || DB::getDatabaseName() !== ':memory:'
            || DB::selectOne('PRAGMA database_list')->file !== '') {
            throw new RuntimeException('In-memory SQLite required.');
        }

        return $app;
    }
}
