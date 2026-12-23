<?php

namespace App\Http\Controllers\API;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Http\Requests\AccountRequest;
use App\UseCases\Account\ManageAccounts;

class AccountController extends Controller
{
    public function __construct(private ManageAccounts $accounts) {}

    public function index(AccountRequest $request)
    {
        return ApiResponseClass::sendResponse($this->accounts->listing($request->user(), $request->validated()), 'Daftar akun');
    }

    public function show(AccountRequest $request, int $id)
    {
        return ApiResponseClass::sendResponse($this->accounts->detail($request->user(), $id), 'Detail akun');
    }

    public function store(AccountRequest $request)
    {
        return ApiResponseClass::sendResponse($this->accounts->change($request->user(), 'create', $request->validated()), 'Akun terdaftar', 201)->header('Cache-Control','private, no-store');
    }

    public function update(AccountRequest $request, int $id)
    {
        return ApiResponseClass::sendResponse($this->accounts->change($request->user(), 'update', $request->validated(), $id), 'Identitas tersimpan');
    }

    public function transition(AccountRequest $request, int $id, string $action)
    {
        return ApiResponseClass::sendResponse($this->accounts->change($request->user(), $action, $request->validated(), $id), 'Status akun tersimpan')->header('Cache-Control','private, no-store');
    }
}
