<?php

use App\Classes\ApiResponseClass;
use App\Http\Middleware\RoleMiddleware;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->prepend(\App\Http\Middleware\MeasureApi::class);
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*')
            ? null : route('login'));
        $middleware->alias([
            'role' => RoleMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (Throwable $error, Request $request) {
            if ($request->is('api/internal/auth/*','api/accounts*','api/employees*','api/auth/*','api/user')) {
                if ($error instanceof HttpResponseException) return $error->getResponse();
                if ($error instanceof AuthenticationException) return ApiResponseClass::sendError('Silakan masuk kembali.',401);
                if ($error instanceof ValidationException) return ApiResponseClass::sendError('Data tidak valid.',422,$error->errors());
                $status = $error instanceof HttpExceptionInterface ? $error->getStatusCode() : 500;
                return ApiResponseClass::sendError(match($status){
                    403=>'Akses ditolak.',404=>'Data tidak ditemukan.',409=>'Status berubah atau tindakan tidak diizinkan.',default=>'Permintaan gagal.'
                },$status);
            }
            if ($request->is('api/daily-reports*', 'api/my/daily-reports*')) {
                if ($error instanceof HttpResponseException) {
                    return $error->getResponse();
                }
                if ($error instanceof ValidationException) {
                    return ApiResponseClass::sendError('Data tidak valid.', 422, $error->errors());
                }
                if ($error instanceof AuthenticationException) {
                    return ApiResponseClass::sendError('Silakan masuk kembali.', 401);
                }
                $status = $error instanceof HttpExceptionInterface ? $error->getStatusCode() : 500;

                return ApiResponseClass::sendError(match ($status) {
                    403 => 'Akses ditolak.',404 => 'Data tidak ditemukan.',default => 'Permintaan laporan gagal.'
                }, $status);
            }
            if ($request->is('api/work-schedule')) {
                if ($error instanceof AuthenticationException) {
                    return ApiResponseClass::sendError('Silakan masuk kembali.', 401);
                }
                if ($error instanceof HttpResponseException) {
                    return $error->getResponse();
                }

                $status = $error instanceof HttpExceptionInterface ? $error->getStatusCode() : 500;

                return ApiResponseClass::sendError('Permintaan jadwal kerja gagal.', $status);
            }
            if (! $request->is('api/attendances', 'api/attendances/*')) {
                return null;
            }
            if ($error instanceof ValidationException) {
                return ApiResponseClass::sendError('Data tidak valid.', 422, $error->errors());
            }
            if ($error instanceof AuthenticationException) {
                return ApiResponseClass::sendError('Silakan masuk kembali.', 401);
            }
            $status = $error instanceof HttpExceptionInterface ? $error->getStatusCode() : 500;

            return ApiResponseClass::sendError($status === 404 ? 'Data tidak ditemukan.' : 'Permintaan absensi gagal.', $status);
        });
    })->create();
