<?php

namespace App\Repositories;

use App\Interfaces\CorrectionRepositoryInterface;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CorrectionRepository implements CorrectionRepositoryInterface
{
    public function lock(int $id): Attendance
    {
        return Attendance::lockForUpdate()->findOrFail($id);
    }

    public function employee(int $id, bool $creating): Employee
    {
        $query = Employee::whereKey($id);
        if ($creating) {
            $query->complete()->whereHas('user',fn ($q)=>$q->where('role','employee')->where('is_active',true));
        }

        return $query->with('user:id,name')->lockForUpdate()->firstOrFail();
    }

    public function exists(int $employee, string $date): bool
    {
        return Attendance::where('employee_id',$employee)->where('attendance_date',$date)->exists();
    }

    public function save(Attendance $record, array $event): void
    {
        $record->saveOrFail();
        DB::table('attendance_corrections')->insert($event + [
            'attendance_id'=>$record->id, 'employee_id'=>$record->employee_id,
            'attendance_date'=>$record->attendance_date->toDateString(), 'version'=>$record->version,
        ]);
    }

    private function scoped(User $user)
    {
        return DB::table('attendance_corrections as c')->join('employees as e','e.id','=','c.employee_id')
            ->when($user->role === 'employee',fn ($q)=>$q->where('e.user_id',$user->id));
    }

    public function page(User $user, array $filters): array
    {
        $query = $this->scoped($user);
        foreach (['date'=>'c.attendance_date','action'=>'c.action','division_id'=>'e.division_id'] as $key=>$column) {
            if (isset($filters[$key])) {
                $query->where($column,$filters[$key]);
            }
        }
        if (isset($filters['search'])) {
            $pattern = '%'.$filters['search'].'%';
            $query->where(fn ($q)=>$q->where('c.employee_name','like',$pattern)->orWhere('e.employee_code','like',$pattern));
        }
        return $query->orderByDesc('c.id')->paginate(10,[
            'c.id','c.attendance_date','c.action','c.employee_name','c.actor_name','c.actor_role',
            'c.before_in','c.before_out','c.after_in','c.after_out','c.occurred_at',
        ])->toArray();
    }

    public function find(User $user, int $id): array
    {
        $event = (array) $this->scoped($user)->where('c.id',$id)->select('c.*')->firstOrFail();
        $event['evidence'] = json_decode($event['evidence'],true,flags:JSON_THROW_ON_ERROR);

        return $event;
    }
}
