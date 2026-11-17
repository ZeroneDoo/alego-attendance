<?php

namespace App\UseCases\Target;

use App\Classes\ApiResponseClass;
use App\Interfaces\TargetRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class DeleteTargetUseCase
{
    public function __construct(
        protected TargetRepositoryInterface $targetRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(string $id)
    {
        DB::beginTransaction();

        try {
            $target = $this->targetRepository->getById($id);

            $this->activityLogService->recordDeleted(
                'target.deleted',
                $target
            );

            $this->targetRepository->delete($id);

            DB::commit();

            return ApiResponseClass::sendResponse(
                null,
                'Target berhasil dihapus'
            );
        } catch (\Exception $e) {
            return ApiResponseClass::rollback($e);
        }
    }
}
