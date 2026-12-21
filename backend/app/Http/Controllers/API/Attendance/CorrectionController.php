<?php

namespace App\Http\Controllers\API\Attendance;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Http\Requests\Attendance\CorrectionRequest;
use App\Interfaces\CorrectionRepositoryInterface;
use App\Services\AttendancePhotoService;
use App\UseCases\Attendance\CorrectAttendance;
use Illuminate\Http\Request;

class CorrectionController extends Controller
{
    public function __construct(private CorrectionRepositoryInterface $repository) {}

    public function save(CorrectionRequest $request, CorrectAttendance $correct, ?int $id = null)
    {
        $attendance = $correct->execute($request->user(), $request->validated(), $id);

        return ApiResponseClass::sendResponse($attendance, 'Absensi disimpan.', $id === null ? 201 : 200);
    }

    public function index(CorrectionRequest $request)
    {
        return ApiResponseClass::sendResponse($this->repository->page($request->user(),$request->validated()), 'Riwayat koreksi.');
    }

    public function show(Request $request, int $id)
    {
        $event = $this->repository->find($request->user(),$id);
        foreach (['in','out'] as $key) {
            $event['evidence'][$key]['has_photo'] = (bool) $event['evidence'][$key]['photo'];
            unset($event['evidence'][$key]['photo']);
        }

        return ApiResponseClass::sendResponse($event, 'Detail koreksi.');
    }

    public function photo(Request $request, int $id, string $kind, AttendancePhotoService $photos)
    {
        $event = $this->repository->find($request->user(),$id);

        return $photos->read($event['evidence'][$kind === 'check-in' ? 'in' : 'out']['photo'], $kind);
    }
}
