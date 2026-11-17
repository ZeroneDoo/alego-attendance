<?php

namespace App\UseCases\Division;

use App\Classes\ApiResponseClass;
use App\Interfaces\DivisionRepositoryInterface;
use App\Services\ActivityLogService;

class GetAllDivisionsUseCase
{
    public function __construct(
        protected DivisionRepositoryInterface $divisionRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(array $params = [])
    {
        try {
            $divisions = $this->divisionRepository->index($params);

            return ApiResponseClass::sendResponse(
                $divisions,
                'Divisions retrieved successfully'
            );
        } catch (\Throwable $e) {
            return ApiResponseClass::throw($e);
        }
    }
}
