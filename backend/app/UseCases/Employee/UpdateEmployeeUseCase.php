<?php

namespace App\UseCases\Employee;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Employee\UpdateEmployeeRequest;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class UpdateEmployeeUseCase
{
    public function __construct(
        protected EmployeeRepositoryInterface $employeeRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(UpdateEmployeeRequest $request, string $id)
    {
        $data = $request->validated();

        DB::beginTransaction();

        try {
            $oldEmployee = $this->employeeRepository->getById($id);

            $oldValues = $oldEmployee->only(array_keys($data));

            $oldAvatar = $oldEmployee->avatar;

            if ($request->hasFile('avatar')) {
                $data['avatar'] = $request->file('avatar')
                    ->store('avatars', 'public');
            }

            $employee = $this->employeeRepository->update($data, $id);

            $newValues = $employee->only(array_keys($data));

            if ($oldValues != $newValues) {
                $this->activityLogService->recordUpdated(
                    'employee.updated',
                    $employee,
                    $oldValues,
                    $newValues
                );
            }

            DB::commit();

            if (isset($data['avatar']) && $oldAvatar) {
                Storage::disk('public')->delete($oldAvatar);
            }

            return ApiResponseClass::sendResponse(
                $employee,
                'Data Karyawan berhasil diubah'
            );
        } catch (\Throwable $e) {
            DB::rollBack();

            if (isset($data['avatar'])) {
                Storage::disk('public')->delete($data['avatar']);
            }

            return ApiResponseClass::throw($e);
        }
    }
}
