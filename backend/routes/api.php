<?php

use App\Http\Controllers\API\Attendance\AttendanceController;
use App\Http\Controllers\API\Auth\AuthController;
use App\Http\Controllers\API\DailyReport\DailyReportController;
use App\Http\Controllers\API\DailyReport\ReportNoteController;
use App\Http\Controllers\API\Data\DivisionController;
use App\Http\Controllers\API\Data\CustomerController;
use App\Http\Controllers\API\Data\EmployeeController;
use App\Http\Controllers\API\Target\ActivityController;
use App\Http\Controllers\API\Target\AnalyticsController;
use App\Http\Controllers\API\Target\TargetController;
use App\Http\Controllers\API\Target\TaskController;
use App\Http\Controllers\API\Attendance\CorrectionController;
use App\Http\Controllers\API\LeaveController;
use App\Http\Controllers\API\WorkSchedule\CalendarController;
use App\Http\Controllers\API\WorkSchedule\WorkScheduleController;
use App\Http\Middleware\ExchangeGuard;
use App\Http\Controllers\API\Auth\GoogleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum', 'role:admin,super_admin,employee'])
    ->prefix('targets/{target}')->controller(TaskController::class)
    ->where(['target' => '[1-9][0-9]*', 'task' => '[1-9][0-9]*'])->group(function () {
        Route::get('labels', 'labels');
        Route::post('labels', 'mutate')->middleware('role:admin,employee');
        Route::patch('labels/{label}', 'mutate')->where('label', '[1-9][0-9]*')->middleware('role:admin,employee');
        Route::delete('labels/{label}', 'mutate')->where('label', '[1-9][0-9]*')->middleware('role:admin,employee');
        Route::get('tasks', 'read');
        Route::get('tasks/{task}', 'read');
        Route::get('trash', 'read')->name('tasks.trash.index');
        Route::get('trash/{task}', 'read')->name('tasks.trash.show');
        Route::post('tasks', 'mutate')->middleware('role:admin,employee');
        Route::patch('tasks/{task}', 'mutate')->middleware('role:admin,employee');
        Route::delete('tasks/{task}', 'mutate')->middleware('role:admin,employee');
        Route::post('tasks/{task}/{operation}', 'mutate')->middleware('role:admin,employee')
            ->whereIn('operation', ['assign', 'move', 'hierarchy', 'duplicate', 'restore']);
    });

Route::middleware(['auth:sanctum','role:admin,super_admin,employee'])
    ->controller(TargetController::class)->where(['id'=>'[1-9][0-9]*'])->group(function () {
        Route::get('targets','index');
        Route::get('targets/{id}','show');
        Route::get('targets/{id}/cover','cover');
        Route::post('targets','store')->middleware('role:admin,employee');
        Route::put('targets/{id}','update')->middleware('role:admin,employee');
        Route::post('targets/{id}/{action}','lifecycle')->middleware('role:admin,employee')->whereIn('action',['archive','restore']);
        Route::get('target-members','candidates');
        Route::get('target-categories','categories');
        Route::middleware('role:admin')->group(function () {
            Route::post('target-categories','saveCategory');
            Route::put('target-categories/{id}','saveCategory');
            Route::post('target-categories/{id}/{action}','categoryLifecycle')->whereIn('action',['archive','restore']);
        });
    });

Route::middleware(['auth:sanctum','role:admin,super_admin,employee'])
    ->controller(CustomerController::class)->where(['id'=>'[1-9][0-9]*'])->group(function () {
        Route::get('customers','index');
        Route::get('customers/{id}','show');
        Route::get('customers/{id}/logo','logo');
        Route::post('customers','save')->middleware('role:admin,employee');
        Route::put('customers/{id}','save')->middleware('role:admin,employee');
        Route::post('customers/{id}/{action}','lifecycle')->middleware('role:admin,employee')->whereIn('action',['archive','restore']);
        Route::get('customer-categories','categories');
        Route::middleware('role:admin')->group(function () {
            Route::post('customer-categories','saveCategory');
            Route::put('customer-categories/{id}','saveCategory');
            Route::post('customer-categories/{id}/{action}','lifecycle')->whereIn('action',['archive','restore']);
        });
    });

Route::middleware('auth:sanctum')->where(['id' => '[0-9]+', 'noteId' => '[0-9]+'])->group(function () {
    Route::middleware('role:employee')->prefix('my/daily-reports')->group(function () {
        Route::get('today', [DailyReportController::class, 'today']);
        Route::get('/', [DailyReportController::class, 'index']);
        Route::post('/', [DailyReportController::class, 'store']);
        Route::get('{id}', [DailyReportController::class, 'show']);
        Route::put('{id}', [DailyReportController::class, 'update']);
        Route::get('{id}/notes', [ReportNoteController::class, 'index']);
    });
    Route::middleware('role:admin,super_admin')->prefix('daily-reports')->group(function () {
        Route::get('/', [DailyReportController::class, 'index']);
        Route::get('monitoring', [DailyReportController::class, 'monitoring']);
        Route::get('{id}', [DailyReportController::class, 'show']);
        Route::get('{id}/notes', [ReportNoteController::class, 'index']);
        Route::post('{id}/notes', [ReportNoteController::class, 'store']);
        Route::put('{id}/notes/{noteId}', [ReportNoteController::class, 'update']);
        Route::delete('{id}/notes/{noteId}', [ReportNoteController::class, 'destroy']);
    });
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware(['auth:sanctum', 'role:super_admin,admin,employee']);

Route::get('monitoring/{section}', [\App\Http\Controllers\API\MonitoringController::class, 'read'])
    ->whereIn('section', ['overview','traffic','performance','health','errors','anomalies'])
    ->middleware(['auth:sanctum','role:operator']);
Route::post('telemetry/view', [\App\Http\Controllers\API\MonitoringController::class, 'view'])
    ->middleware(['auth:sanctum','role:operator,admin,super_admin,employee','throttle:60,1']);

Route::get('audit-trail', \App\Http\Controllers\API\AuditController::class)
    ->middleware(['auth:sanctum', 'role:operator']);

Route::prefix('internal/auth')->middleware(ExchangeGuard::class)->group(function(){
    Route::post('session',[GoogleController::class,'session']);
    Route::post('google/start',[GoogleController::class,'start'])->middleware('throttle:60,1');
    Route::post('google/exchange',[GoogleController::class,'exchange'])->middleware('throttle:60,1');
});

Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->middleware(['throttle:30,1',ExchangeGuard::class]);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('password', \App\Http\Controllers\API\Auth\ChangePassword::class)->middleware(['role:super_admin','throttle:6,1'])->name('password.change');
        Route::match(['get', 'post'], 'sessions', \App\Http\Controllers\API\Auth\Sessions::class)
            ->middleware(['role:super_admin,operator,admin,employee', 'throttle:30,1']);
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me'])->middleware('role:super_admin,operator,admin,employee')->name('identity');
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('attendance-corrections')->controller(CorrectionController::class)->group(function () {
        Route::middleware('role:admin')->group(function () {
            Route::post('/', 'save');
            Route::patch('{id}', 'save')->whereNumber('id');
        });
        Route::middleware('role:admin,super_admin,employee')->group(function () {
            Route::get('/', 'index');
            Route::get('{id}', 'show')->whereNumber('id');
            Route::get('{id}/photos/{kind}', 'photo')->whereNumber('id')->whereIn('kind',['check-in','check-out']);
        });
    });

    Route::prefix('leaves')->controller(LeaveController::class)->group(function () {
        Route::middleware('role:admin,super_admin,employee')->group(function () {
            Route::get('/', 'index');
            Route::get('{id}', 'show')->whereNumber('id');
            Route::get('{id}/attachment', 'attachment')->whereNumber('id');
        });
        Route::middleware('role:admin')->group(function () {
            Route::get('preview', 'preview');
            Route::post('/', 'save');
            Route::put('{id}', 'save')->whereNumber('id');
            Route::post('{id}/cancel', 'save')->whereNumber('id');
        });
    });

    Route::middleware('role:super_admin,admin')->prefix('work-calendar')->controller(CalendarController::class)->group(function () {
        Route::match(['get', 'put'], 'weekly', 'weekly');
        Route::get('holidays', 'index');
        Route::post('holidays', 'save');
        Route::patch('holidays/{id}', 'save')->whereNumber('id');
        Route::delete('holidays/{id}', 'destroy')->whereNumber('id');
    });

    Route::get('work-schedule', [WorkScheduleController::class, 'show'])
        ->middleware('role:super_admin,admin');
    Route::put('work-schedule', [WorkScheduleController::class, 'update'])
        ->middleware('role:super_admin,admin');

    Route::middleware('role:admin,super_admin')->group(function () {
        Route::apiResource('divisions', DivisionController::class);
        Route::pattern('employee','[0-9]+');
        Route::post('employees/{id}/{action}',[EmployeeController::class,'lifecycle'])->whereNumber('id')->whereIn('action',['archive','restore']);
        Route::apiResource('employees', EmployeeController::class)->except('destroy');
    });

    Route::middleware('role:admin,super_admin,employee')->controller(ActivityController::class)
        ->where(['target'=>'[1-9][0-9]*','task'=>'[1-9][0-9]*','customer'=>'[1-9][0-9]*',
            'id'=>'[1-9][0-9]*','attachment'=>'[1-9][0-9]*'])->group(function () {
            foreach (['activities', 'customers/{customer}/activities', 'targets/{target}/activities',
                'targets/{target}/tasks/{task}/activities'] as $path) {
                Route::get($path, 'index');
                Route::post($path, 'store')->middleware('role:admin,employee');
            }
            Route::get('activities/{id}', 'show');
            Route::match(['put','patch','delete'], 'activities/{id}', 'mutate')->middleware('role:admin,employee');
            Route::get('activities/{id}/attachments/{attachment}', 'attachment');
        });

    // Attendance Employee Routes
    Route::middleware('role:employee')->group(function () {
        Route::post('attendances/check-in', [AttendanceController::class, 'checkIn']);
        Route::post('attendances/check-out', [AttendanceController::class, 'checkOut']);
        Route::get('/attendances/my-attendance', [AttendanceController::class, 'myAttendance']);
        Route::get('attendances/my-attendance/today', [AttendanceController::class, 'today']);
        Route::get('attendances/my-attendance/calendar', [AttendanceController::class, 'calendar']);
        Route::get('/attendances/my-attendance/{id}', [AttendanceController::class, 'myAttendanceShow'])->whereNumber('id');
    });

    // Attendance Admin Routes
    Route::middleware('role:admin,super_admin')->group(function () {
        Route::get('/attendances', [AttendanceController::class, 'index']);
        Route::get('attendances/monitoring', [AttendanceController::class, 'monitoring']);
        Route::get('/attendances/{id}', [AttendanceController::class, 'show'])->whereNumber('id');
    });

    Route::get('attendances/{id}/photos/{kind}', [AttendanceController::class, 'photo'])
        ->whereNumber('id')->whereIn('kind', ['check-in', 'check-out'])
        ->middleware('role:employee,admin,super_admin');
});

Route::middleware(['auth:sanctum', 'role:admin,super_admin,employee'])
    ->prefix('crm/analytics')->group(function () {
        foreach (['overview', 'trends', 'targets', 'upcoming', 'activities', 'productivity', 'customers'] as $section) {
            $route = Route::get($section, AnalyticsController::class)
                ->defaults('section', $section);
            if (in_array($section, ['productivity', 'customers'], true)) {
                $route->middleware('role:admin,super_admin');
            }
        }
    });
