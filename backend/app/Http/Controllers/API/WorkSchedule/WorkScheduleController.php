<?php

namespace App\Http\Controllers\API\WorkSchedule;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Http\Requests\WorkSchedule\UpdateWorkScheduleRequest;
use App\Models\WorkSchedule;
use App\UseCases\WorkSchedule\GetWorkScheduleUseCase;
use App\UseCases\WorkSchedule\UpdateWorkScheduleUseCase;
use Illuminate\Http\JsonResponse;

class WorkScheduleController extends Controller
{
    public function show(GetWorkScheduleUseCase $get): JsonResponse
    {
        return $this->respond($get->execute());
    }

    public function update(UpdateWorkScheduleRequest $request, UpdateWorkScheduleUseCase $update): JsonResponse
    {
        return $this->respond($update->execute($request->validated()));
    }

    private function respond(WorkSchedule $schedule): JsonResponse
    {
        return ApiResponseClass::sendResponse([
            'id' => $schedule->getKey(),
            ...$schedule->hours(),
            'timezone' => $schedule->timezone,
        ], 'Jadwal kerja.');
    }
}
