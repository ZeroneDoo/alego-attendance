<?php

namespace App\UseCases\Target;

use App\Classes\ApiResponseClass;
use App\Interfaces\TargetRepositoryInterface;
use App\Services\ActivityLogService;

class GetTargetDetailUseCase
{
    public function __construct(
        protected TargetRepositoryInterface $targetRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(string $id)
    {
        $data = $this->targetRepository->getById($id);

        return ApiResponseClass::sendResponse(
            $data,
            'Data Target berhasil diambil'
        );
    }
}
