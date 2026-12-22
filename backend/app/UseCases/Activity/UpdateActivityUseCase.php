<?php

namespace App\UseCases\Activity;

use App\Classes\ApiResponseClass;
use App\Interfaces\ActivityRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UpdateActivityUseCase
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

        $data = $request->only([
            'title',
            'description',
            'result_value',
            'activity_date',
        ]);

        DB::beginTransaction();

        try {
            $oldValues = $activity->only(array_keys($data));

            $activity = $this->activityRepository->update($data, $id);

            $newValues = $activity->only(array_keys($data));

            if ($oldValues != $newValues) {
                $this->activityLogService->recordUpdated(
                    'activity.updated',
                    $activity,
                    $oldValues,
                    $newValues
                );
            }

            DB::commit();

            return ApiResponseClass::sendResponse(
                $activity,
                'Activity berhasil diubah'
            );
        } catch (\Exception $e) {
            return ApiResponseClass::rollback($e);
        }
    }
}
