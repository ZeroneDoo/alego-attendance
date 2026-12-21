<?php

namespace App\UseCases\Employee;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Employee\UpdateEmployeeRequest;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Services\ActivityLogService;
use App\UseCases\Account\ManageAccounts;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class UpdateEmployeeUseCase
{
    public function __construct(
        protected ManageAccounts $accounts,
        protected EmployeeRepositoryInterface $employeeRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(UpdateEmployeeRequest $request, string $id)
    {
        $data = $request->validated();

        $newAvatar = null;
        DB::beginTransaction();

        try {
            $oldEmployee = $this->accounts->lockProfile($request->user(), $id);
            abort_if($oldEmployee->archived_at, 409);

            $this->accounts->updateProfileIdentity($request->user(), $oldEmployee->user, $data);
            $data = array_intersect_key($data, array_flip(['division_id', 'position', 'phone', 'avatar', 'join_date']));
            $oldValues = $oldEmployee->only(array_keys($data));

            $oldAvatar = $oldEmployee->avatar;

            if ($request->hasFile('avatar')) {
                $data['avatar'] = $newAvatar = $request->file('avatar')
                    ->store('avatars', 'public');
                if (! $data['avatar']) {
                    throw new \RuntimeException('Unggah avatar gagal.');
                }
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
        } catch (\Throwable $e) {
            DB::rollBack();
            if ($newAvatar) {
                Storage::disk('public')->delete($newAvatar);
            }
            throw $e;
        }

        if ($newAvatar && $oldAvatar && $newAvatar !== $oldAvatar) {
            try {
                Storage::disk('public')->delete($oldAvatar);
            } catch (\Throwable $error) {
                report($error);
            }
        }

        return ApiResponseClass::sendResponse($employee, 'Data Karyawan berhasil diubah');
    }
}
