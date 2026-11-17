<?php

namespace App\UseCases\Activity;

use App\Classes\ApiResponseClass;
use App\Interfaces\ActivityRepositoryInterface;
use App\Services\ActivityLogService;

class GetActivityDetailUseCase
{
    public function __construct(
        protected ActivityRepositoryInterface $activityRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(string $id)
    {
        $data = $this->activityRepository->getById($id);

        return ApiResponseClass::sendResponse(
            $data,
            'Data Activity berhasil diambil'
        );
    }
}
