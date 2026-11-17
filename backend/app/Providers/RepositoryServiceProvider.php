<?php

namespace App\Providers;

use App\Interfaces\{
    ActivityRepositoryInterface,
    AttendanceRepositoryInterface,
    AuthRepositoryInterface,
    DailyReportRepositoryInterface,
    DivisionRepositoryInterface,
    EmployeeRepositoryInterface,
    MarketingPostAnalysisRepositoryInterface,
    TargetRepositoryInterface
};
use App\Repositories\{
    ActivityRepository,
    AttendanceRepository,
    AuthRepository,
    DailyReportRepository,
    DivisionRepository,
    EmployeeRepository,
    MarketingPostAnalysisRepository,
    TargetRepository
};
use Illuminate\Support\ServiceProvider;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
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
