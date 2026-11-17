<?php

namespace App\UseCases\Division;

use App\Classes\ApiResponseClass;
use App\Interfaces\DivisionRepositoryInterface;
use App\Services\ActivityLogService;

class GetDivisionDetailUseCase
{
    public function __construct(
        protected DivisionRepositoryInterface $divisionRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(string $id)
    {
        $data = $this->divisionRepository->getById($id);
        return ApiResponseClass::sendResponse($data, 'Data Divisi berhasil diambil');
    }
}
