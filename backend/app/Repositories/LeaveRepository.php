<?php

namespace App\Repositories;

use App\Interfaces\LeaveRepositoryInterface;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\EmployeeLeave;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class LeaveRepository implements LeaveRepositoryInterface
{
    private function records(User $actor)
    {
        return DB::table('employee_leaves as l')
            ->join('employees as e','e.id','=','l.employee_id')
            ->join('users as u','u.id','=','e.user_id')
            ->leftJoin('divisions as d','d.id','=','e.division_id')
            ->when($actor->role === 'employee', fn ($q) => $q->where('e.user_id',$actor->id));
    }

    public function page(User $actor, array $filters): array
    {
        $query = $this->records($actor);
        if (isset($filters['search'])) {
            $pattern = '%'.$filters['search'].'%';
            $query->where(fn ($q) => $q->where('u.name','like',$pattern)->orWhere('e.employee_code','like',$pattern));
        }
        if (isset($filters['division_id'])) {
            $query->where('e.division_id',$filters['division_id']);
        }
        if (isset($filters['date'])) {
            $query->whereExists(fn ($q) => $q->selectRaw('1')->from('employee_leave_days')
                ->whereColumn('leave_id','l.id')->whereColumn('version','l.version')
                ->where('effective',true)->where('date',$filters['date']));
        }
        $summary = (clone $query)->whereNull('l.cancelled_at')->groupBy('l.category')
            ->selectRaw('l.category, COUNT(*) AS total')->pluck('total','category');
        if (isset($filters['category'])) {
            $query->where('l.category',$filters['category']);
        }
        if (isset($filters['status'])) {
            $query->whereNull('l.cancelled_at', 'and', $filters['status'] === 'cancelled');
        }
        $page = $query->orderByDesc('l.start_date')->orderByDesc('l.id')->paginate(10, [
            'l.id','l.employee_id','u.name','d.name as division','l.start_date','l.end_date','l.category','l.duration','l.cancelled_at','l.version',
        ]);

        return ['summary'=>(object) $summary->all(),'records'=>$page];
    }

    public function find(User $actor, int $id): object
    {
        return $this->records($actor)->where('l.id',$id)->select('l.*','u.name','d.name as division')->firstOrFail();
    }

    public function detail(User $actor, int $id): array
    {
        $record = (array) $this->find($actor,$id);
        $record['has_attachment'] = $record['attachment'] !== null;
        unset($record['attachment']);
        $record['days'] = DB::table('employee_leave_days')->where('leave_id',$id)->where('version',$record['version'])
            ->where('effective',true)->orderBy('date')->pluck('date');
        $record['history'] = DB::table('employee_leave_history as h')->join('users as u','u.id','=','h.actor_id')
            ->where('leave_id',$id)->orderByDesc('h.id')->get(['u.name','h.occurred_at','h.action','h.reason']);

        return $record;
    }

    public function eligible(int $employee): bool
    {
        $profile = Employee::complete()->whereKey($employee)->lockForUpdate()->first();
        return $profile && $profile->user()->where('role','employee')->where('is_active',true)->lockForUpdate()->first();
    }

    public function lock(int $id): EmployeeLeave
    {
        return EmployeeLeave::lockForUpdate()->findOrFail($id);
    }

    public function conflicts(int $employee, array $dates, ?int $except): array
    {
        $leave = DB::table('employee_leave_days')->where('employee_id',$employee)
            ->when($except,fn ($q) => $q->where('leave_id','!=',$except))->whereIn('active_date',$dates)
            ->lockForUpdate()->pluck('active_date')->all();
        $attendance = Attendance::query()->where('employee_id',$employee)->whereIn('attendance_date',$dates)
            ->lockForUpdate()->toBase()->pluck('attendance_date')->all();

        return array_values(array_unique([...$leave,...$attendance]));
    }

    public function save(EmployeeLeave $leave, array $days, User $actor, string $action, ?string $reason): void
    {
        $leave->save();
        DB::table('employee_leave_days')->where('leave_id',$leave->id)->whereNotNull('active_date')->update(['active_date'=>null]);
        foreach (array_chunk($days, 400) as $chunk) {
            $rows = [];
            foreach ($chunk as $day) {
                $rows[] = ['leave_id'=>$leave->id,'employee_id'=>$leave->employee_id,'version'=>$leave->version,
                    'date'=>$day['date'],'effective'=>$day['effective_working_day'],'holiday'=>$day['holiday_name'],
                    'active_date'=>$day['effective_working_day'] ? $day['date'] : null];
            }
            DB::table('employee_leave_days')->insert($rows);
        }
        DB::table('employee_leave_history')->insert(['leave_id'=>$leave->id,'actor_id'=>$actor->id,
            'occurred_at'=>now('UTC'),'action'=>$action,'reason'=>$reason,
            'snapshot'=>json_encode($leave->getAttributes(), JSON_THROW_ON_ERROR)]);
    }
}
