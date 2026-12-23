<?php

namespace App\Http\Controllers\API\WorkSchedule;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Interfaces\CalendarRepositoryInterface;
use App\Services\DailySchedule;
use App\UseCases\WorkSchedule\ManageCalendar;
use Illuminate\Http\JsonResponse;
use App\Http\Requests\WorkSchedule\CalendarRequest;

class CalendarController extends Controller
{
    public function __construct(private CalendarRepositoryInterface $calendar, private ManageCalendar $manage) {}

    public function weekly(CalendarRequest $request): JsonResponse
    {
        if ($request->isMethod('put')) {
            $fields = $request->validated();
            $this->manage->weekly(array_map('intval', $fields['days']));
        }
        $today = now(DailySchedule::ZONE)->toDateString();

        return ApiResponseClass::sendResponse(['days' => $this->calendar->days($today), 'today' => $today], 'Hari kerja.');
    }

    public function index(CalendarRequest $request): JsonResponse
    {
        $fields = $request->validated();

        return ApiResponseClass::sendResponse([
            'items' => $this->calendar->holidays((int) $fields['year']),
            'today' => now(DailySchedule::ZONE)->toDateString(),
        ], 'Hari libur.');
    }

    public function save(CalendarRequest $request, ?int $id = null): JsonResponse
    {
        $fields = $request->validated();
        $id = $this->manage->holiday($id, $fields);

        return ApiResponseClass::sendResponse(compact('id'), 'Hari libur disimpan.', $request->isMethod('post') ? 201 : 200);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->manage->holiday($id, null);

        return ApiResponseClass::sendResponse(compact('id'), 'Hari libur dihapus.');
    }
}
