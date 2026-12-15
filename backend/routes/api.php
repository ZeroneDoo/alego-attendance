<?php

use App\Http\Controllers\API\Attendance\AttendanceController;
use App\Http\Controllers\API\Auth\AuthController;
use App\Http\Controllers\API\Data\DivisionController;
use App\Http\Controllers\API\Data\EmployeeController;
use App\Http\Controllers\API\Target\ActivityController;
use App\Http\Controllers\API\Target\TargetController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});

Route::middleware('auth:sanctum')->group(function () {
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
        Route::get('/attendances/my-attendance/{id}', [AttendanceController::class, 'myAttendanceShow']);
    });

    // Attendance Admin Routes
    Route::middleware('role:admin,super_admin')->group(function () {
        Route::get('/attendances', [AttendanceController::class, 'index']);
        Route::get('/attendances/{id}', [AttendanceController::class, 'show']);
    });
});
