<?php

namespace App\Http\Controllers\API\Attendance;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Http\Requests\Attendance\{
    CheckInRequest,
    CheckOutRequest
};
use App\Interfaces\AttendanceRepositoryInterface;
use App\Models\Attendance;
use App\Services\AttendancePhotoService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AttendanceController extends Controller
{
    private AttendanceRepositoryInterface $attendanceRepository;
    private AttendancePhotoService $photoService;

    public function __construct(AttendanceRepositoryInterface $attendanceRepository, AttendancePhotoService $photoService)
    {
        $this->attendanceRepository = $attendanceRepository;
        $this->photoService = $photoService;
    }

    /**
     * Check-in karyawan.
     */
    public function checkIn(CheckInRequest $request)
    {
        $employee = $request->user()->employeeProfile;

        if (!$employee) {
            return ApiResponseClass::sendError(
                'Profil karyawan tidak ditemukan.',
                404
            );
        }

        $now = Carbon::now('Asia/Jakarta');
        $photoPath = null;

        DB::beginTransaction();

        try {
            $photoPath = $this->photoService->store(
                $request->file('photo'),
                'attendances/check-in'
            );

            $attendance = $this->attendanceRepository->checkIn(
                (string) $employee->id,
                [
                    'attendance_date' => $now->toDateString(),
                    'check_in_at' => $now,
                    'check_in_photo' => $photoPath,
                    'check_in_latitude' => $request->latitude,
                    'check_in_longitude' => $request->longitude,
                    'check_in_address' => $request->address,
                ]
            );

            DB::commit();

            return ApiResponseClass::sendResponse(
                $attendance,
                'Check-in berhasil dilakukan.',
                201
            );
        } catch (ValidationException $e) {
            DB::rollBack();

            $this->photoService->delete($photoPath);

            return ApiResponseClass::sendError(
                'Check-in gagal.',
                422,
                $e->errors()
            );
        } catch (\Throwable $e) {
            $this->photoService->delete($photoPath);

            return ApiResponseClass::rollback($e);
        }
    }

    /**
     * Check-out karyawan.
     */
    public function checkOut(CheckOutRequest $request)
    {
        $employee = $request->user()->employeeProfile;

        if (!$employee) {
            return ApiResponseClass::sendError(
                'Profil karyawan tidak ditemukan.',
                404
            );
        }

        $now = Carbon::now('Asia/Jakarta');
        $photoPath = null;

        DB::beginTransaction();

        try {
            $photoPath = $this->photoService->store(
                $request->file('photo'),
                'attendances/check-out'
            );

            $attendance = $this->attendanceRepository->checkOut(
                (string) $employee->id,
                [
                    'attendance_date' => $now->toDateString(),
                    'check_out_at' => $now,
                    'check_out_photo' => $photoPath,
                    'check_out_latitude' => $request->latitude,
                    'check_out_longitude' => $request->longitude,
                    'check_out_address' => $request->address,
                ]
            );

            DB::commit();

            return ApiResponseClass::sendResponse(
                $attendance,
                'Check-out berhasil dilakukan.'
            );
        } catch (ValidationException $e) {
            DB::rollBack();

            $this->photoService->delete($photoPath);

            return ApiResponseClass::sendError(
                'Check-out gagal.',
                422,
                $e->errors()
            );
        } catch (\Throwable $e) {
            $this->photoService->delete($photoPath);

            return ApiResponseClass::rollback($e);
        }
    }

    /**
     * Riwayat absensi karyawan yang login.
     */
    public function myAttendance(Request $request)
    {
        $employee = $request->user()->employeeProfile;

        if (!$employee) {
            return ApiResponseClass::sendError(
                'Profil karyawan tidak ditemukan.',
                404
            );
        }

        $attendances = $this->attendanceRepository->getMyAttendance(
            (string) $employee->id,
            $request->get('limit', 10)
        );

        return ApiResponseClass::sendResponse(
            $attendances,
            'Riwayat absensi berhasil diambil.'
        );
    }

    /**
     * Detail riwayat absensi karyawan yang login.
     */
    public function myAttendanceShow(
        Request $request,
        string $id
    ) {
        $employee = $request->user()->employeeProfile;

        if (!$employee) {
            return ApiResponseClass::sendError(
                'Profil karyawan tidak ditemukan.',
                404
            );
        }

        $attendance = $this->attendanceRepository
            ->getMyAttendanceById(
                (string) $employee->id,
                $id
            );

        return ApiResponseClass::sendResponse(
            $attendance,
            'Detail absensi berhasil diambil.'
        );
    }

    /**
     * Seluruh data absensi untuk admin.
     */
    public function index(Request $request)
    {
        $attendances = $this->attendanceRepository->index(
            $request->get('limit', 10)
        );

        return ApiResponseClass::sendResponse(
            $attendances,
            'Data absensi berhasil diambil.'
        );
    }

    /**
     * Detail absensi untuk admin.
     */
    public function show(string $id)
    {
        $attendance = $this->attendanceRepository->getById($id);

        return ApiResponseClass::sendResponse(
            $attendance,
            'Detail absensi berhasil diambil.'
        );
    }
}
