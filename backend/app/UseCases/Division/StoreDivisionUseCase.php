<?php

namespace App\UseCases\Division;

use App\Classes\ApiResponseClass;
use App\Interfaces\DivisionRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class StoreDivisionUseCase
{
    public function __construct(
        protected DivisionRepositoryInterface $divisionRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(array $data)
    {
        DB::beginTransaction();
        try {
            $division = $this->divisionRepository->store($data);

            $this->activityLogService->recordCreated(
                'division.created',
                $division
            );

            DB::commit();
            return ApiResponseClass::sendResponse($division, 'Data Divisi berhasil ditambahkan', 201);
        } catch (\Exception $e) {
            return ApiResponseClass::rollback($e);
        }
    }
}
