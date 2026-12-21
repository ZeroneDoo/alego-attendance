<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LeaveDays
{
    public function __construct(private WorkCalendar $calendar) {}

    public function category(int $employee, string $date): ?string
    {
        return $this->active($employee, $date)?->category;
    }

    public function active(int $employee, string $date): ?object
    {
        return DB::table('employee_leave_days as d')->join('employee_leaves as l','l.id','=','d.leave_id')
            ->where('d.employee_id',$employee)->where('active_date',$date)->first(['l.category','l.start_date','l.end_date']);
    }

    public function checkIn(int $employee, string $date): void
    {
        if ($this->category($employee,$date)) {
            throw ValidationException::withMessages(['date'=>"Izin aktif pada $date. Hubungi admin untuk pembatalan."]);
        }
    }

    public function protectCalendar(string $today, ?array $dates = null): void
    {
        $rows = DB::table('employee_leave_days as d')->join('employee_leaves as l',function ($join) {
            $join->on('l.id','=','d.leave_id')->on('l.version','=','d.version');
        })->whereNull('l.cancelled_at')->where('d.date','>=',$today)
            ->when($dates,fn ($q) => $q->whereIn('d.date',$dates))
            ->select('d.date','d.effective')->distinct()->orderBy('d.date')->get();
        if ($rows->isEmpty()) {
            return;
        }
        $days = $rows->pluck('effective','date');
        foreach ($days->groupBy(fn ($value,$date) => substr($date, 0, 7), preserveKeys: true) as $month) {
            $dates = $month->keys();
            foreach ($this->calendar->range($dates->first(),$dates->last()) as $date=>$day) {
                if ($month->has($date) && (bool) $month[$date] !== $day['effective_working_day']) {
                    throw ValidationException::withMessages(['date'=>"Perubahan memengaruhi izin aktif pada $date. Sesuaikan izin terlebih dahulu."]);
                }
            }
        }
    }
}
