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
