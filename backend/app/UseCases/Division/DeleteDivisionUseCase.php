<?php

namespace App\UseCases\Division;

use App\Classes\ApiResponseClass;
use App\Interfaces\DivisionRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class DeleteDivisionUseCase
{
    public function __construct(
        protected DivisionRepositoryInterface $divisionRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(string $id)
    {
        DB::beginTransaction();
        try {
            $division = $this->divisionRepository->getById($id);

            $this->activityLogService->recordDeleted(
                'division.deleted',
                $division
            );

            $this->divisionRepository->delete($id);
            DB::commit();
            return ApiResponseClass::sendResponse(null, 'Data Divisi berhasil dihapus');
        } catch (\Exception $e) {
            return ApiResponseClass::rollback($e);
        }
    }
}
