<?php

namespace App\UseCases\Employee;

use App\Classes\ApiResponseClass;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Services\ActivityLogService;

class GetAllEmployeesUseCase
{
    public function __construct(
        protected EmployeeRepositoryInterface $employeeRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(array $params = [])
    {
        $data = $this->employeeRepository->index($params);

        return ApiResponseClass::sendResponse(
            $data,
            'Data Karyawan berhasil diambil'
        );
    }
}
