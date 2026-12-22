<?php

namespace App\UseCases\Activity;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Activity\StoreActivityRequest;
use App\Interfaces\ActivityRepositoryInterface;
use App\Models\TargetAssignment;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class StoreActivityUseCase
{
    public function __construct(
        protected ActivityRepositoryInterface $activityRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(StoreActivityRequest $request)
    {
        $employee = $request->user()->employee;

        if (!$employee) {
            return ApiResponseClass::sendError(
                'Data karyawan tidak ditemukan',
                404
            );
        }

        $assignment = TargetAssignment::findOrFail(
            $request->target_assignment_id
        );

        if ($assignment->removed_at || $assignment->target->archived_at || $assignment->target->target_value === null ||
            (string) $assignment->employee_id !== (string) $employee->id) {
            return ApiResponseClass::sendError(
                'Kamu tidak memiliki akses ke target ini',
                403
            );
        }

        $data = $request->only([
            'target_assignment_id',
            'title',
            'description',
            'result_value',
            'activity_date',
        ]);

        DB::beginTransaction();

        try {
            $activity = $this->activityRepository->store($data);

            $this->activityLogService->recordCreated(
                'activity.created',
                $activity
            );

            DB::commit();

            return ApiResponseClass::sendResponse(
                $activity,
                'Activity berhasil ditambahkan',
                201
            );
        } catch (\Exception $th) {
            return ApiResponseClass::rollback($th);
        }
    }
}
