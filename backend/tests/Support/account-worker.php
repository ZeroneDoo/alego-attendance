<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../../vendor/autoload.php';
if (getenv('ALEGO_TEST_MYSQL') !== '1') {
    exit(2);
}
$app = Tests\Support\IdentityEnvironment::boot(Kernel::class);
$kernel = $app->make(Kernel::class);
[, $worker,$barrier,$id] = $argv;
$division = $argv[4] ?? null;
DB::connection()->beforeExecuting(function (string $sql) use ($worker, $barrier, $division) {
    $statement = $division === 'logout' ? 'delete from `personal_access_tokens`' : ($division ? 'for update' : 'insert into `users`');
    if (! str_contains($sql, $statement)) {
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
if (!$division) {
    try {
        App\Models\User::create(['email' => $id, 'name' => 'QA', 'role' => 'super_admin', 'is_active' => true]);
        echo 201;
    } catch (Illuminate\Database\UniqueConstraintViolationException) {
        echo 409;
    }
    exit;
}
$fields = ['division_id' => $division, 'email' => $id, 'name' => 'QA', 'role' => 'employee', 'position' => 'QA', 'join_date' => '2026-01-01'];
$request = Request::create($division === 'logout' ? '/api/auth/logout' : '/api/employees', 'POST', $division === 'logout' ? [] : $fields, [], [], ['HTTP_ACCEPT' => 'application/json', 'HTTP_AUTHORIZATION' => 'Bearer '.getenv('TEST_BEARER')]);
echo $kernel->handle($request)->getStatusCode();
