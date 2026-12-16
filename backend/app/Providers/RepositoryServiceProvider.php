<?php

namespace App\Providers;

use App\Interfaces\ActivityRepositoryInterface;
use App\Interfaces\AttendanceRepositoryInterface;
use App\Interfaces\AuthRepositoryInterface;
use App\Interfaces\DailyReportRepositoryInterface;
use App\Interfaces\DivisionRepositoryInterface;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Interfaces\MarketingPostAnalysisRepositoryInterface;
use App\Interfaces\TargetRepositoryInterface;
use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Repositories\ActivityRepository;
use App\Repositories\AttendanceRepository;
use App\Repositories\AuthRepository;
use App\Repositories\DailyReportRepository;
use App\Repositories\DivisionRepository;
use App\Repositories\EmployeeRepository;
use App\Repositories\MarketingPostAnalysisRepository;
use App\Repositories\TargetRepository;
use App\Repositories\WorkScheduleRepository;
use Illuminate\Support\ServiceProvider;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        $this->app->bind(WorkScheduleRepositoryInterface::class, WorkScheduleRepository::class);
        $this->app->bind(DivisionRepositoryInterface::class, DivisionRepository::class);
        $this->app->bind(EmployeeRepositoryInterface::class, EmployeeRepository::class);
        $this->app->bind(AuthRepositoryInterface::class, AuthRepository::class);
        $this->app->bind(TargetRepositoryInterface::class, TargetRepository::class);
        $this->app->bind(ActivityRepositoryInterface::class, ActivityRepository::class);
        $this->app->bind(AttendanceRepositoryInterface::class, AttendanceRepository::class);
        $this->app->bind(DailyReportRepositoryInterface::class, DailyReportRepository::class);
        $this->app->bind(MarketingPostAnalysisRepositoryInterface::class, MarketingPostAnalysisRepository::class);
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        //
    }
}
