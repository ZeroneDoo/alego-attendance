<?php

use App\Services\GoogleIdentity;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

require __DIR__.'/../../vendor/autoload.php';
if (getenv('ALEGO_TEST_MYSQL') !== '1') {
    exit(2);
}
$app = Tests\Support\IdentityEnvironment::boot(Kernel::class);
$kernel = $app->make(Kernel::class);
[, $barrier,$worker] = $argv;
config(['identity.exchange' => getenv('TEST_SECRET'), 'identity.mode' => getenv('QA_AUTH_MODE') ?: 'dual', 'identity.client' => 'qa.apps.googleusercontent.com', 'cache.default' => 'array']);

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
