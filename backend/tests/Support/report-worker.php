<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../../vendor/autoload.php';
$app = require __DIR__.'/../../bootstrap/app.php';
$kernel = $app->make(Kernel::class);
$kernel->bootstrap();
if (! $app->environment('testing') || getenv('ALEGO_TEST_MYSQL') !== '1' || DB::getDriverName() !== 'mysql' || DB::connection()->getConfig('host') !== '127.0.0.1' || ! preg_match('/^alego_attendance_test_[a-f0-9]{12}$/', DB::getDatabaseName())) {
    exit(2);
}
$db = DB::selectOne('SELECT DATABASE() AS db, @@port AS port');
if ($db->db !== DB::getDatabaseName() || (int) $db->port !== 19361) {
    exit(3);
}
Carbon::setTestNow('2031-01-09 15:00:00');
DB::connection()->beforeExecuting(function ($sql) {
    if (str_contains($sql, 'work_schedules') && str_contains($sql, 'for update')) {
        echo "ready\n";
        flush();
    }
});
$request = Request::create('/api/my/daily-reports', 'POST', ['title' => 'QA', 'description' => 'Test'], [], [], ['HTTP_ACCEPT' => 'application/json', 'HTTP_AUTHORIZATION' => 'Bearer '.getenv('TEST_BEARER')]);
$response = $kernel->handle($request);
echo $response->getStatusCode();
$kernel->terminate($request,$response);
