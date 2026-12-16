<?php

namespace App\UseCases\Attendance;

use App\Interfaces\AttendanceRepositoryInterface;
use App\Models\Attendance;
use App\Models\User;
use App\Services\ActivityLogService;
use App\Services\AttendanceGeocoder;
use App\Services\AttendancePhotoService;
use App\Services\DailySchedule;
use Illuminate\Support\Facades\DB;

class RecordAttendanceUseCase
{
    public function __construct(
        private AttendanceRepositoryInterface $repository,
        private AttendancePhotoService $photos,
        private AttendanceGeocoder $geocoder,
        private DailySchedule $daily,
        private ActivityLogService $log,
    ) {}

    public function execute(User $user, array $input, bool $checkOut): Attendance
    {
        $employee = $user->employee;
        abort_unless($employee, 404, 'Profil karyawan tidak ditemukan.');
        $now = now()->startOfSecond();
        $kind = $checkOut ? 'check-out' : 'check-in';
        $prefix = $checkOut ? 'check_out' : 'check_in';
        $lat = number_format((float) $input['latitude'], 7, '.', '');
        $lng = number_format((float) $input['longitude'], 7, '.', '');

        $address = $this->geocoder->resolve($lat, $lng);
        $path = $this->photos->store($input['photo'], 'attendances/'.$kind, $user->name, $now, "$lat, $lng", $address);
        try {
            return DB::transaction(function () use ($employee, $checkOut, $prefix, $now, $lat, $lng, $path, $address) {
                $data = [
                    $prefix.'_address' => $address,
                    'attendance_date' => $now->toDateString(),
                    $prefix.'_at' => $now,
                    $prefix.'_latitude' => $lat,
                    $prefix.'_longitude' => $lng,
                    $prefix.'_photo' => $path,
                ];
                $attendance = $checkOut
                    ? $this->repository->checkOut((string) $employee->id, $data)
                    : $this->repository->checkIn((string) $employee->id, $data);
                if (! $checkOut) {
                    $this->daily->capture();
                }
                $this->log->record('attendance.'.$prefix, $attendance);

                return $attendance;
            });
        } catch (\Throwable $e) {
            $this->photos->delete($path);
            throw $e;
        }
    }
}
