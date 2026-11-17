<?php

namespace App\UseCases\Employee;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Employee\StoreEmployeeRequest;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class StoreEmployeeUseCase
{
    public function __construct(
        protected EmployeeRepositoryInterface $employeeRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(StoreEmployeeRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('avatar')) {
            $data['avatar'] = $request->file('avatar')
                ->store('avatars', 'public');
        }

        DB::beginTransaction();

        try {
            $employee = $this->employeeRepository->store($data);

            $this->activityLogService->recordCreated(
                'employee.created',
                $employee
            );

            DB::commit();

            return ApiResponseClass::sendResponse(
                $employee,
                'Data Karyawan berhasil ditambahkan',
                201
            );
        } catch (\Throwable $e) {

            if (isset($data['avatar'])) {
                Storage::disk('public')->delete($data['avatar']);
            }

            return ApiResponseClass::rollback($e);
        }
    }
}
