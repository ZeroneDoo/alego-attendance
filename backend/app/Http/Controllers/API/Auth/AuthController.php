<?php

namespace App\Http\Controllers\API\Auth;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Interfaces\AuthRepositoryInterface;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private AuthRepositoryInterface $authRepository;

    public function __construct(AuthRepositoryInterface $authRepository)
    {
        $this->authRepository = $authRepository;
    }

    public function login(LoginRequest $request)
    {
        try {
            $data = $this->authRepository->login($request->validated());

            return ApiResponseClass::sendResponse(
                $data,
                'Login berhasil'
            );
        } catch (ValidationException $e) {
            return ApiResponseClass::sendError(
                'Email atau password tidak valid',
                401,
                $e->errors()
            );
        } catch (\Throwable $e) {
            Log::error('Authentication request failed', ['type' => $e::class]);

            return ApiResponseClass::sendError('Layanan autentikasi gagal.', 500);
        }
    }

    public function logout()
    {
        try {
            $this->authRepository->logout();

            return ApiResponseClass::sendResponse(
                null,
                'Logout berhasil'
            );
        } catch (\Throwable $e) {
            Log::error('Authentication request failed', ['type' => $e::class]);

            return ApiResponseClass::sendError('Layanan autentikasi gagal.', 500);
        }
    }

    public function me()
    {
        try {
            $data = $this->authRepository->me();

            return ApiResponseClass::sendResponse(
                $data,
                'Data user berhasil diambil'
            );
        } catch (\Throwable $e) {
            Log::error('Authentication request failed', ['type' => $e::class]);

            return ApiResponseClass::sendError('Layanan autentikasi gagal.', 500);
        }
    }
}
