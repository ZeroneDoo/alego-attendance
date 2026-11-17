<?php

namespace App\UseCases\Division;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Division\UpdateDivisionRequest;
use App\Interfaces\DivisionRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class UpdateDivisionUseCase
{
    public function __construct(
        protected DivisionRepositoryInterface $divisionRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(UpdateDivisionRequest $request, string $id)
    {
        DB::beginTransaction();
        try {
            $division = $this->divisionRepository->getById($id);

            $oldValues = $division->only(
                array_keys($request->validated())
            );

            $updatedDivision = $this->divisionRepository->update($request->validated(), $id);

            $newValues = $updatedDivision->only(
                array_keys($request->validated())
            );

            if ($oldValues != $newValues) {
                $this->activityLogService->recordUpdated(
                    'division.updated',
                    $updatedDivision,
                    $oldValues,
                    $newValues
                );
            }

            DB::commit();
            return ApiResponseClass::sendResponse($division, 'Data Divisi berhasil diubah');
        } catch (\Exception $e) {
            return ApiResponseClass::rollback($e);
        }
    }
}
