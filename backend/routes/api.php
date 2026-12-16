<?php

use App\Http\Controllers\API\Attendance\AttendanceController;
use App\Http\Controllers\API\Auth\AuthController;
use App\Http\Controllers\API\DailyReport\DailyReportController;
use App\Http\Controllers\API\DailyReport\ReportNoteController;
use App\Http\Controllers\API\Data\DivisionController;
use App\Http\Controllers\API\Data\EmployeeController;
use App\Http\Controllers\API\Target\ActivityController;
use App\Http\Controllers\API\Target\TargetController;
use App\Http\Controllers\API\WorkSchedule\WorkScheduleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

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
})->middleware('auth:sanctum');

Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me'])->middleware('role:super_admin,admin,employee');
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('work-schedule', [WorkScheduleController::class, 'show'])
        ->middleware('role:super_admin,admin,employee');
    Route::put('work-schedule', [WorkScheduleController::class, 'update'])
        ->middleware('role:super_admin');

    Route::middleware('role:admin,super_admin')->group(function () {
        Route::apiResource('divisions', DivisionController::class);
        Route::apiResource('employees', EmployeeController::class);
        Route::apiResource('targets', TargetController::class);
        Route::get('activities', [ActivityController::class, 'index']);
        Route::get('activities/{id}', [ActivityController::class, 'show']);
    });

    Route::middleware('role:employee')->group(function () {
        // Route::get('my-targets', [TargetController::class, 'myTargets']);
        Route::get('activities', [ActivityController::class, 'index']);
        Route::post('activities', [ActivityController::class, 'store']);
        Route::put('activities/{id}', [ActivityController::class, 'update']);
        Route::patch('activities/{id}', [ActivityController::class, 'update']);
        Route::delete('activities/{id}', [ActivityController::class, 'destroy']);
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
