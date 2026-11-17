<?php

namespace App\UseCases\Target;

use App\Classes\ApiResponseClass;
use App\Http\Requests\Target\StoreTargetRequest;
use App\Interfaces\TargetRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;

class StoreTargetUseCase
{
    public function __construct(
        protected TargetRepositoryInterface $targetRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(StoreTargetRequest $request)
    {
        $data = [
            'title' => $request->title,
            'target_value' => $request->target_value,
            'unit' => $request->unit,
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'created_by' => $request->user()->id,
            'employee_ids' => $request->employee_ids,
        ];

        if ($request->has('description')) {
            $data['description'] = $request->description;
        }

        DB::beginTransaction();
        try {
            $target = $this->targetRepository->store($data);

            $this->activityLogService->recordCreated(
                'target.created',
                $target
            );

            DB::commit();

            return ApiResponseClass::sendResponse(
                $target,
                'Target berhasil ditambahkan',
                201
            );
        } catch (\Exception $th) {
            return ApiResponseClass::rollback($th);
        }
    }
}
