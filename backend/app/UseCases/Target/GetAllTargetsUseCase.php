<?php

namespace App\UseCases\Target;

use App\Classes\ApiResponseClass;
use App\Interfaces\TargetRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class GetAllTargetsUseCase
{
    public function __construct(
        protected TargetRepositoryInterface $targetRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(Request $request)
    {
        $limit = $request->query('limit', 10);

        $data = $this->targetRepository->index($limit);

        return ApiResponseClass::sendResponse(
            $data,
            'Data Target berhasil diambil'
        );
    }
}
