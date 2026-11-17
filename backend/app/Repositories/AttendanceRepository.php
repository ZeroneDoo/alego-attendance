<?php

namespace App\Repositories;

use App\Interfaces\AttendanceRepositoryInterface;
use App\Models\Attendance;
use Illuminate\Validation\ValidationException;

class AttendanceRepository implements AttendanceRepositoryInterface
{
    public function index($limit = 10)
    {
        return Attendance::with([
            'employee.user',
            'employee.division',
        ])
            ->latest('attendance_date')
            ->paginate($limit);
    }

    public function getById(string $id)
    {
        return Attendance::with([
            'employee.user',
            'employee.division',
        ])->findOrFail($id);
    }

    public function getByEmployeeAndDate(
        string $employeeId,
        string $date
    ) {
        return Attendance::where('employee_id', $employeeId)
            ->whereDate('attendance_date', $date)
            ->first();
    }

    /**
     * Mengambil seluruh riwayat absensi karyawan.
     */
    public function getMyAttendance(
        string $employeeId,
        $limit = 10
    ) {
        return Attendance::where('employee_id', $employeeId)
            ->latest('attendance_date')
            ->paginate($limit);
    }

    /**
     * Mengambil detail absensi berdasarkan ID
     * dengan memastikan record milik karyawan tersebut.
     */
    public function getMyAttendanceById(
        string $employeeId,
        string $id
    ) {
        return Attendance::where('employee_id', $employeeId)
            ->findOrFail($id);
    }

    /**
     * Proses check-in karyawan.
     */
    public function checkIn(
        string $employeeId,
        array $data
    ) {
        $existingAttendance = $this->getByEmployeeAndDate(
            $employeeId,
            $data['attendance_date']
        );

        if ($existingAttendance) {
            throw ValidationException::withMessages([
                'attendance' => [
                    'Kamu sudah melakukan check-in hari ini.'
                ],
            ]);
        }

        return Attendance::create([
            'employee_id' => $employeeId,
            'attendance_date' => $data['attendance_date'],
            'check_in_at' => $data['check_in_at'],
            'check_in_photo' => $data['check_in_photo'],
            'check_in_latitude' => $data['check_in_latitude'],
            'check_in_longitude' => $data['check_in_longitude'],
            'check_in_address' => $data['check_in_address'] ?? null,
            'status' => 'checked_in',
        ]);
    }

    /**
     * Proses check-out karyawan.
     */
    public function checkOut(
        string $employeeId,
        array $data
    ) {
        $attendance = Attendance::where('employee_id', $employeeId)
            ->whereDate('attendance_date', $data['attendance_date'])
            ->lockForUpdate()
            ->first();

        if (!$attendance) {
            throw ValidationException::withMessages([
                'attendance' => [
                    'Kamu belum melakukan check-in hari ini.'
                ],
            ]);
        }

        if ($attendance->check_out_at) {
            throw ValidationException::withMessages([
                'attendance' => [
                    'Kamu sudah melakukan check-out hari ini.'
                ],
            ]);
        }

        $attendance->fill([
            'check_out_at' => $data['check_out_at'],
            'check_out_photo' => $data['check_out_photo'],
            'check_out_latitude' => $data['check_out_latitude'],
            'check_out_longitude' => $data['check_out_longitude'],
            'check_out_address' => $data['check_out_address'] ?? null,
            'status' => 'completed',
        ]);

        $attendance->save();

        return $attendance;
    }

    public function store(array $data)
    {
        return Attendance::create($data);
    }

    public function update(array $data, string $id)
    {
        $attendance = $this->getById($id);

        $attendance->fill($data);

        if (!$attendance->isDirty()) {
            return $attendance;
        }

        $attendance->save();

        return $attendance;
    }

    public function delete(string $id)
    {
        Attendance::destroy($id);
    }
}
