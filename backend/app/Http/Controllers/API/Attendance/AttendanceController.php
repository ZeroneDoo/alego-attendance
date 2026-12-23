<?php

namespace App\Http\Controllers\API\Attendance;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Http\Requests\Attendance\AttendanceQueryRequest;
use App\Http\Requests\Attendance\CalendarRequest;
use App\Http\Requests\Attendance\CheckInRequest;
use App\Http\Requests\Attendance\CheckOutRequest;
use App\Interfaces\AttendanceRepositoryInterface;
use App\Services\AttendancePhotoService;
use App\UseCases\Attendance\MonitorAttendanceUseCase;
use App\UseCases\Attendance\RecordAttendanceUseCase;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    public function __construct(private AttendanceRepositoryInterface $attendanceRepository) {}

    public function checkIn(CheckInRequest $request, RecordAttendanceUseCase $record)
    {
        return ApiResponseClass::sendResponse(
            $record->execute($request->user(), $request->validated(), checkOut: false),
            'Check-in berhasil dilakukan.', 201
        );
    }

    public function checkOut(CheckOutRequest $request, RecordAttendanceUseCase $record)
    {
        return ApiResponseClass::sendResponse(
            $record->execute($request->user(), $request->validated(), checkOut: true),
            'Check-out berhasil dilakukan.'
        );
    }

    private function employeeId(Request $request): string
    {
        $employee = $request->user()->employee;
        abort_unless($employee, 404);

        return (string) $employee->id;
    }

    public function myAttendance(AttendanceQueryRequest $request)
    {
        return ApiResponseClass::sendResponse(
            $this->attendanceRepository->getMyAttendance($this->employeeId($request), $request->filters()),
            'Riwayat absensi berhasil diambil.'
        );
    }

    public function today(Request $request, \App\Services\LeaveDays $days)
    {
        $date = today('Asia/Jakarta')->toDateString();
        $leave = $days->active($this->employeeId($request), $date);

        return ApiResponseClass::sendResponse([
            'date' => $date,
            'calendar' => app(\App\Services\WorkCalendar::class)->resolve($date),
            'leave' => $leave?->category,
            'active_leave' => $leave,
            'attendance' => $this->attendanceRepository->getByEmployeeAndDate($this->employeeId($request), $date),
        ], 'Absensi hari ini berhasil diambil.');
    }

    public function calendar(CalendarRequest $request)
    {
        $month = $request->validated('month');
        $start = CarbonImmutable::parse($month.'-01');

        return ApiResponseClass::sendResponse([
            'month' => $month,
            'today' => today()->toDateString(),
            'attendances' => $this->attendanceRepository->calendar(
                $this->employeeId($request), $start->toDateString(), $start->endOfMonth()->toDateString()
            ),
        ], 'Kalender absensi berhasil diambil.');
    }

    public function myAttendanceShow(Request $request, string $id)
    {
        return ApiResponseClass::sendResponse(
            $this->attendanceRepository->getMyAttendanceById($this->employeeId($request), $id),
            'Detail absensi berhasil diambil.'
        );
    }

    public function index(AttendanceQueryRequest $request)
    {
        return ApiResponseClass::sendResponse(
            $this->attendanceRepository->index($request->filters()),
            'Data absensi berhasil diambil.'
        );
    }

    public function monitoring(AttendanceQueryRequest $request, MonitorAttendanceUseCase $monitor)
    {
        return ApiResponseClass::sendResponse(
            $monitor->execute($request->filters(monitoring: true)), 'Monitoring absensi berhasil diambil.'
        );
    }

    public function show(string $id)
    {
        return ApiResponseClass::sendResponse(
            $this->attendanceRepository->getById($id), 'Detail absensi berhasil diambil.'
        );
    }

    public function photo(Request $request, string $id, string $kind, AttendancePhotoService $photos)
    {
        $record = $request->user()->role === 'employee'
            ? $this->attendanceRepository->getMyAttendanceById($this->employeeId($request), $id)
            : $this->attendanceRepository->getById($id);

        return $photos->read($kind === 'check-in' ? $record->check_in_photo : $record->check_out_photo, $kind);
    }
}
