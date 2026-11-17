<?php

namespace App\UseCases\Employee;

use App\Classes\ApiResponseClass;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class DeleteEmployeeUseCase
{
    public function __construct(
        protected EmployeeRepositoryInterface $employeeRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(string $id)
    {
        DB::beginTransaction();

        try {
            $employee = $this->employeeRepository->getById($id);

            $this->activityLogService->recordDeleted(
                'employee.deleted',
                $employee
            );

            $this->employeeRepository->delete($id);

            DB::commit();

            return ApiResponseClass::sendResponse(
                null,
                'Data Karyawan berhasil dihapus'
            );
        } catch (\Throwable $e) {
            return ApiResponseClass::rollback($e);
        }
    }
}
