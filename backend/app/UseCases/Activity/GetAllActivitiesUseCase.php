<?php

namespace App\UseCases\Activity;

use App\Classes\ApiResponseClass;
use App\Interfaces\ActivityRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class GetAllActivitiesUseCase
{
    public function __construct(
        protected ActivityRepositoryInterface $activityRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(Request $request)
    {
        $limit = $request->query('limit', 10);

        $actor = $request->user();
        $data = $this->activityRepository->index($limit, $actor->role === 'employee' ? $actor->employee->id : null);

        return ApiResponseClass::sendResponse(
            $data,
            'Data Activity berhasil diambil'
        );
    }
}
