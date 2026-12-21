<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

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

[, $kind, $worker, $barrier, $root] = $argv;
Storage::set('local', Storage::build(['driver' => 'local', 'root' => $root]));
Carbon::setTestNow(getenv('LEAVE_RACE') ? '2030-01-07 08:00:00' : '2026-12-15 02:00:00');

// Both requests must reach the shared locking read before either proceeds.
DB::connection()->beforeExecuting(function (string $sql) use ($kind, $worker, $barrier) {
    $sql = strtolower($sql);
    $table = in_array($kind,['check-out','correction'],true) ? 'attendances' : 'work_schedules';
    if (!str_contains($sql, $table) || !str_contains($sql, 'for update')) {
        return;
    }
    touch($barrier.'/'.$worker);
    $deadline = microtime(true) + 12;
    while (! is_file($barrier.'/'.(1 - $worker))) {
        if (microtime(true) > $deadline) {
            throw new RuntimeException('Concurrency barrier timed out.');
        }
        usleep(10000);
    }
});

$request = Request::create('/api/attendances/'.$kind, 'POST',
    ['latitude' => '0', 'longitude' => '0'], [],
    ['photo' => UploadedFile::fake()->image('selfie.jpg', 320, 240)],
    ['HTTP_ACCEPT' => 'application/json', 'HTTP_AUTHORIZATION' => 'Bearer '.getenv('TEST_BEARER')]
);
if ($kind === 'correction') {
    $request = Request::create('/api/attendance-corrections/'.getenv('CORRECTION_ID'),'PATCH',[
        'check_in'=>'06:00:00','check_out'=>'07:00:00','version'=>1,
    ],[],[],['HTTP_ACCEPT'=>'application/json','HTTP_AUTHORIZATION'=>'Bearer '.getenv('TEST_BEARER')]);
}
if ($kind === 'leave') {
    $request = Request::create('/api/leaves', 'POST', [
        'employee_id'=>getenv('LEAVE_RACE'),'category'=>'permission','reason'=>'QA',
        'start_date'=>'2030-01-07','end_date'=>'2030-01-07',
    ], [], [], ['HTTP_ACCEPT'=>'application/json','HTTP_AUTHORIZATION'=>'Bearer '.getenv('TEST_BEARER')]);
}
$response = $kernel->handle($request);
echo $response->getStatusCode();
$kernel->terminate($request, $response);
