<?php

namespace App\UseCases\Employee;

use App\Classes\ApiResponseClass;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Services\ActivityLogService;

class GetEmployeeDetailUseCase
{
    public function __construct(
        protected EmployeeRepositoryInterface $employeeRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(string $id)
    {
        $data = $this->employeeRepository->getById($id);

        return ApiResponseClass::sendResponse(
            $data,
            'Data Karyawan berhasil diambil'
        );
    }
}
