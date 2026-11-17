<?php

namespace App\UseCases\Target;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Target\UpdateTargetRequest;
use App\Interfaces\TargetRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class UpdateTargetUseCase
{
    public function __construct(
        protected TargetRepositoryInterface $targetRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(UpdateTargetRequest $request, string $id)
    {
        $data = $request->only([
            'title',
            'description',
            'target_value',
            'unit',
            'start_date',
            'end_date',
        ]);

        DB::beginTransaction();

        try {
            $oldTarget = $this->targetRepository->getById($id);

            $oldValues = $oldTarget->only(array_keys($data));

            $target = $this->targetRepository->update($data, $id);

            $newValues = $target->only(array_keys($data));

            if ($oldValues != $newValues) {
                $this->activityLogService->recordUpdated(
                    'target.updated',
                    $target,
                    $oldValues,
                    $newValues
                );
            }

            DB::commit();

            return ApiResponseClass::sendResponse(
                $target,
                'Target berhasil diubah'
            );
        } catch (\Exception $e) {
            return ApiResponseClass::rollback($e);
        }
    }
}
