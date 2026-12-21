<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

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

[, $worker,$barrier,$id] = $argv;
$division = $argv[4] ?? null;
DB::connection()->beforeExecuting(function (string $sql) use ($worker, $barrier, $division) {
    if (! str_contains($sql, $division ? 'for update' : 'account_locks')) {
        return;
    }
    touch($barrier.'/'.$worker);
    $end = microtime(true) + 10;
    while (! is_file($barrier.'/'.(1 - $worker))) {
        if (microtime(true) > $end) {
            exit(3);
        }
        usleep(10000);
    }
});
$fields = $division ? ['division_id' => $division, 'email' => $id, 'name' => 'QA', 'role' => 'employee', 'position' => 'QA', 'join_date' => '2026-01-01'] : [];
$request = Request::create($division ? '/api/employees' : '/api/accounts/'.$id.'/deactivate', 'POST', $fields, [], [], ['HTTP_ACCEPT' => 'application/json', 'HTTP_AUTHORIZATION' => 'Bearer '.getenv('TEST_BEARER')]);
echo $kernel->handle($request)->getStatusCode();
