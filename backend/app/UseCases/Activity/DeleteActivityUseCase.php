<?php

namespace App\UseCases\Activity;

use App\Classes\ApiResponseClass;
use App\Interfaces\ActivityRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DeleteActivityUseCase
{
    public function __construct(
        protected ActivityRepositoryInterface $activityRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(Request $request, string $id)
    {
        $activity = $this->activityRepository->getById($id);

        $employee = $request->user()->employee;

        if (!$employee || $activity->task_id || $activity->assignment->removed_at || $activity->assignment->target->archived_at ||
            (string) $activity->assignment->employee_id !== (string) $employee->id) {
            return ApiResponseClass::sendError(
                'Kamu tidak memiliki akses ke activity ini',
                403
            );
        }

        DB::beginTransaction();

        try {
            $activity = $this->activityRepository->getById($id);

            $this->activityLogService->recordDeleted(
                'activity.deleted',
                $activity
            );
            $this->activityRepository->delete($id);

            DB::commit();

            return ApiResponseClass::sendResponse(
                null,
                'Activity berhasil dihapus'
            );
        } catch (\Exception $e) {
            return ApiResponseClass::rollback($e);
        }
    }
}
