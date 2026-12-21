<?php

use App\Services\Monitoring\Metrics;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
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
Carbon::setTestNow('2031-01-01 00:00:00');
$request = Request::create('/api/synthetic');
$metrics = app(Metrics::class);
for ($i = 0; $i < 50; $i++) {
    $metrics->request($request, 200, 75);
}
