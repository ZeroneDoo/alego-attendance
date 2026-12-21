<?php

use App\Services\DailySchedule;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

Schedule::call(fn () => DB::transaction(fn () => app(DailySchedule::class)->capture()))
    ->timezone(DailySchedule::ZONE)->dailyAt('00:00')->name('daily-schedule-snapshot');

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::call(function(){
    DB::table('google_login_attempts')->where('issued_at','<',now()->subDay())->delete();
})->hourly()->name('prune-google-attempts');
Schedule::command('sanctum:prune-expired --hours=0')->hourly();

Schedule::call(fn()=>app(\App\Services\Monitoring\MonitorSchedule::class)->tick())
    ->when(fn()=>config('monitoring.enabled') && \Illuminate\Support\Facades\Schema::hasTable('monitor_state'))
    ->everyMinute()->name('monitor-heartbeat')->withoutOverlapping(5);
Schedule::call(fn()=>app(\App\Services\Monitoring\MonitorSchedule::class)->prune())
    ->when(fn()=>\Illuminate\Support\Facades\Schema::hasTable('monitor_state'))
    ->everyFiveMinutes()->name('monitor-retention')->withoutOverlapping(5);
