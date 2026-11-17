<?php

namespace App\UseCases\Employee;

use App\Classes\ApiResponseClass;
use App\Interfaces\EmployeeRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class GetAllEmployeesUseCase
{
    public function __construct(
        protected EmployeeRepositoryInterface $employeeRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(Request $request)
    {
        $limit = $request->query('limit', 10);
        $data = $this->employeeRepository->index($limit);

        return ApiResponseClass::sendResponse(
            $data,
            'Data Karyawan berhasil diambil'
        );
    }
}
