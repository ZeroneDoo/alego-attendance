<?php

namespace App\UseCases\Employee;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Employee\StoreEmployeeRequest;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Services\ActivityLogService;
use App\UseCases\Account\ManageAccounts;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class StoreEmployeeUseCase
{
    public function __construct(
        protected ManageAccounts $accounts,
        protected EmployeeRepositoryInterface $employeeRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(StoreEmployeeRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('avatar')) {
            $data['avatar'] = $request->file('avatar')
                ->store('avatars', 'public');
            if (! $data['avatar']) {
                throw new \RuntimeException('Unggah avatar gagal.');
            }
        }

        DB::beginTransaction();

        try {
            $user = $this->accounts->registerProfile($request->user(), $data);
            $employee = $this->employeeRepository->store(['user_id' => $user->id] + $data);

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
            DB::rollBack();
            if (isset($data['avatar'])) {
                Storage::disk('public')->delete($data['avatar']);
            }
            throw $e;
        }
    }
}
