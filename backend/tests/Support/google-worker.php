<?php

use App\Services\GoogleIdentity;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();

if (! $app->environment('testing') || getenv('ALEGO_TEST_MYSQL') !== '1'
    || DB::getDriverName() !== 'mysql'
    || DB::connection()->getConfig('host') !== '127.0.0.1'
    || (string) DB::connection()->getConfig('port') !== '19361'
    || ! preg_match('/^alego_attendance_test_[a-f0-9]{12}$/', DB::getDatabaseName())
    || DB::selectOne('SELECT DATABASE() AS db')->db !== DB::getDatabaseName()) {
    exit(2);
}

[, $barrier,$worker] = $argv;
config(['identity.exchange' => getenv('TEST_SECRET'), 'identity.mode' => getenv('QA_AUTH_MODE') ?: 'dual', 'identity.client' => 'qa.apps.googleusercontent.com', 'cache.default' => 'array']);
Http::preventStrayRequests();
Http::fake([GoogleIdentity::JWKS => Http::response(json_decode(getenv('QA_JWKS'), true))]);
DB::connection()->beforeExecuting(function ($sql) use ($worker, $barrier) {
    if (! str_contains($sql, 'account_locks')) {
        return;
    }
    touch($barrier.'/'.$worker);
    $end = microtime(true) + 15;
    while (! file_exists($barrier.'/'.(1 - $worker))) {
        if (microtime(true) > $end) {
            exit(3);
        }
        usleep(10000);
    }
});
$request = Request::create('/api/internal/auth/google/exchange', 'POST', ['id_token' => getenv('TEST_PROOF')], [], [], [
    'HTTP_ACCEPT' => 'application/json', 'HTTP_X_ALEGO_EXCHANGE' => getenv('TEST_SECRET'),
    'HTTP_X_ALEGO_MODE' => getenv('QA_AUTH_MODE') ?: 'dual', 'HTTP_X_ALEGO_CLIENT' => 'qa.apps.googleusercontent.com',
]);
echo $kernel->handle($request)->getStatusCode();
