<?php

namespace App\Repositories;

use App\Interfaces\AttendanceRepositoryInterface;
use App\Models\Attendance;
use App\Models\Employee;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Validation\ValidationException;

class AttendanceRepository implements AttendanceRepositoryInterface
{
    private const PROFILE = ['user:id,name,is_active', 'division:id,name'];

    private function population(array $filters): Builder
    {
        return Employee::query()->complete()
            ->whereHas('user', function (Builder $users) use ($filters) {
                $users->where('role', 'employee');
                if (($filters['account_status'] ?? 'active') === 'active') {
                    $users->where('is_active', true);
                }
            })
            ->when($filters['employee_id'] ?? null, fn ($q, $id) => $q->whereKey($id))
            ->when($filters['division_id'] ?? null, fn ($q, $id) => $q->where('division_id', $id));
    }

    private function records(array $filters, ?string $employeeId = null): Builder
    {
        $records = Attendance::query();
        if ($employeeId !== null) {
            $records->where('employee_id', $employeeId);
        } else {
            if (($filters['account_status'] ?? 'active') === 'all' && empty($filters['monitoring'])) {
                $records->whereHas('employee', fn ($q) => $q
                    ->when($filters['employee_id'] ?? null, fn ($q, $id) => $q->whereKey($id))
                    ->when($filters['division_id'] ?? null, fn ($q, $id) => $q->where('division_id', $id)));
            } else {
                $records->whereIn('employee_id', $this->population($filters)->select('id'));
            }
        }
        if (isset($filters['start_date'])) {
            $records->whereBetween('attendance_date', [$filters['start_date'], $filters['end_date']]);
        }

        return $records;
    }

    private function withProfile(Builder $records): Builder
    {
        return $records->with(['employee' => fn ($q) => $q
            ->select('id', 'user_id', 'division_id', 'employee_code')->with(self::PROFILE)]);
    }

    public function index(array $filters)
    {
        return $this->withProfile($this->records($filters))
            ->latest('attendance_date')->orderByDesc('id')->paginate($filters['per_page']);
    }

    public function monitoring(array $filters)
    {
        $range = [$filters['start_date'], $filters['end_date']];
        $employees = $this->population($filters)
            ->select('id', 'user_id', 'division_id', 'employee_code')
            ->with(self::PROFILE)
            ->with(['attendances' => fn ($q) => $q
                ->select('id', 'employee_id', 'attendance_date', 'check_in_at', 'check_out_at', 'status', 'manual', 'corrected', 'check_in_photo', 'check_out_photo')
                ->whereBetween('attendance_date', $range)->orderBy('attendance_date')])
            ->orderBy('id')->paginate($filters['per_page']);

        $counts = $this->records(['monitoring' => true] + $filters)
            ->whereNotNull('check_in_at')
            ->selectRaw('attendance_date, COUNT(*) as checked_in, COUNT(check_out_at) as checked_out')
            ->groupBy('attendance_date')->get()
            ->keyBy(fn ($row) => $row->attendance_date->toDateString());

        $days = \Illuminate\Support\Facades\DB::table('employee_leave_days as d')
            ->join('employee_leaves as l','l.id','=','d.leave_id')->whereBetween('d.active_date',$range);
        $leaveCounts = (clone $days)->whereIn('d.employee_id',$this->population($filters)->select('id'))
            ->groupBy('d.active_date','l.category')->selectRaw('d.active_date, l.category, count(*) as total')
            ->get()->groupBy('active_date');
        $leaves = $days->whereIn('d.employee_id',$employees->getCollection()->pluck('id'))
            ->get(['d.employee_id','d.active_date','l.category'])->groupBy('employee_id');
        foreach ($employees as $employee) {
            $employee->setAttribute('leaves',(object) $leaves->get($employee->id,collect())->pluck('category','active_date')->all());
        }

        return [$employees, $counts, $leaveCounts];
    }

    public function getById(string $id)
    {
        return $this->withProfile($this->records(['account_status' => 'all']))->findOrFail($id);
    }

    public function getByEmployeeAndDate(string $employeeId, string $date)
    {
        return Attendance::where('employee_id', $employeeId)->where('attendance_date', $date)->first();
    }

    public function getMyAttendance(string $employeeId, array $filters)
    {
        return $this->records($filters, $employeeId)->latest('attendance_date')->paginate($filters['per_page']);
    }

    public function calendar(string $employeeId, string $start, string $end)
    {
        return Attendance::where('employee_id', $employeeId)
            ->whereBetween('attendance_date', [$start, $end])->orderBy('attendance_date')->get();
    }

    public function getMyAttendanceById(string $employeeId, string $id)
    {
        return Attendance::where('employee_id', $employeeId)->findOrFail($id);
    }

    public function checkIn(string $employeeId, array $data)
    {
        try {
            return Attendance::create([
                'employee_id' => $employeeId,
                'attendance_date' => $data['attendance_date'],
                'check_in_at' => $data['check_in_at'],
                'captured_in_at' => $data['check_in_at'],
                'check_in_photo' => $data['check_in_photo'],
                'check_in_address' => $data['check_in_address'],
                'check_in_latitude' => $data['check_in_latitude'],
                'check_in_longitude' => $data['check_in_longitude'],
                'status' => 'checked_in',
            ]);
        } catch (UniqueConstraintViolationException $e) {
            if (! str_contains($e->getMessage(), 'attendances_employee_date_unique')
                && ! str_contains($e->getMessage(), 'attendances.employee_id, attendances.attendance_date')) {
                throw $e;
            }
            throw ValidationException::withMessages(['attendance' => 'Kamu sudah melakukan check-in hari ini.']);
        }
    }

    public function checkOut(string $employeeId, array $data)
    {
        $attendance = Attendance::where('employee_id', $employeeId)
            ->where('attendance_date', $data['attendance_date'])
            ->lockForUpdate()->first();

        if (! $attendance?->check_in_at) {
            throw ValidationException::withMessages(['attendance' => 'Kamu belum melakukan check-in hari ini.']);
        }
        if ($attendance->check_out_at) {
            throw ValidationException::withMessages(['attendance' => 'Kamu sudah melakukan check-out hari ini.']);
        }
        if ($attendance->check_in_at->gt($data['check_out_at']) || (($attendance->manual || $attendance->corrected) && $attendance->check_in_at->eq($data['check_out_at']))) {
            throw ValidationException::withMessages(['attendance' => 'Waktu check-out harus setelah check-in.']);
        }

        $attendance->fill([
            'check_out_at' => $data['check_out_at'],
            'captured_out_at' => $data['check_out_at'],
            'manual_checkout' => false,
            'version' => $attendance->version + 1,
            'check_out_photo' => $data['check_out_photo'],
            'check_out_address' => $data['check_out_address'],
            'check_out_latitude' => $data['check_out_latitude'],
            'check_out_longitude' => $data['check_out_longitude'],
            'status' => 'completed',
        ]);
        $updated = Attendance::whereKey($attendance->id)->whereNull('check_out_at')
            ->update($attendance->getDirty());
        if (! $updated) {
            throw ValidationException::withMessages(['attendance' => 'Kamu sudah melakukan check-out hari ini.']);
        }

        return $attendance->refresh();
    }
}
