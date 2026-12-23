<?php

namespace App\Repositories;

use App\Interfaces\TargetRepositoryInterface;
use App\Models\Customer;
use App\Models\Employee;
use App\Models\Target;
use App\Models\TargetCategory;
use App\Models\User;
use App\UseCases\Target\GetTargetProgressUseCase;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Validation\ValidationException;

class TargetRepository implements TargetRepositoryInterface
{
    private function visible(User $actor): Builder
    {
        $query = Target::query();
        if ($actor->role === 'employee') {
            $query->whereHas('members', fn ($q) => $q->where('employee_id', $actor->employee->id));
        }

        return $query;
    }

    private function relations(Builder $query): Builder
    {
        return $query->with(['tasks'=>fn($q)=>GetTargetProgressUseCase::metrics($q),'customer:id,name,archived_at', 'category', 'creator:id,name',
            'members.employee:id,user_id,division_id,avatar', 'members.employee.user:id,name', 'members.employee.division:id,name']);
    }

    public function index(User $actor, array $filters): LengthAwarePaginator
    {
        $query = $this->relations($this->visible($actor));
        if ($filters['archived'] ?? false) {
            $query->whereNotNull('archived_at');
        } else {
            $query->whereNull('archived_at');
        }
        foreach (['category_id', 'priority'] as $key) {
            if (isset($filters[$key])) {
                $query->where($key, $filters[$key]);
            }
        }
        if (isset($filters['employee_id'])) {
            $query->whereHas('members', fn ($q) => $q->where('employee_id', $filters['employee_id']));
        }
        if (isset($filters['search'])) {
            $like = '%'.$filters['search'].'%';
            $query->where(fn ($q) => $q->where('title', 'like', $like)->orWhere('code', 'like', $like)
                ->orWhereHas('customer', fn ($c) => $c->where('name', 'like', $like)));
        }
        if (isset($filters['status'])) {
            GetTargetProgressUseCase::filter($query,$filters['status']);
        }

        return $query->latest('id')->paginate(12);
    }

    public function getById(User $actor, int $id, bool $lock = false): Target
    {
        $query = $this->visible($actor);

        return ($lock ? $query->lockForUpdate() : $this->relations($query))->findOrFail($id);
    }

    public function categories(bool $includeArchived): array
    {
        return TargetCategory::query()->when(! $includeArchived, fn ($q) => $q->whereNull('archived_at'))->orderBy('name')->get()->all();
    }

    public function category(int $id): TargetCategory
    {
        return TargetCategory::lockForUpdate()->findOrFail($id);
    }

    private function eligible(): Builder
    {
        return Employee::complete()->whereHas('user', fn ($q) => $q->where('is_active', true)->where('role', 'employee'));
    }

    public function candidates(string $search): LengthAwarePaginator
    {
        return $this->eligible()->select('id', 'user_id', 'division_id', 'employee_code')
            ->with(['user:id,name', 'division:id,name'])
            ->where(fn ($q) => $q->where('employee_code', 'like', "%$search%")
                ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%$search%")))
            ->orderBy('employee_code')->paginate(15)->through(fn ($e) => [
                'id' => $e->id, 'name' => $e->user->name, 'division' => $e->division?->name, 'code' => $e->employee_code,
            ]);
    }

    public function save(Target $target, array $data): void
    {
        foreach (['customer_id' => Customer::class, 'category_id' => TargetCategory::class] as $key => $class) {
            if (isset($data[$key]) && $data[$key] != $target->$key &&
                ! $class::whereNull('archived_at')->lockForUpdate()->find($data[$key])) {
                throw ValidationException::withMessages([$key => 'Pilihan tidak tersedia atau sudah diarsipkan.']);
            }
        }
        $target->forceFill($data)->saveOrFail();
    }

    public function syncMembers(Target $target, array $ids, User $actor): array
    {
        $existing = $target->assignments()->lockForUpdate()->get()->keyBy('employee_id');
        $current = $existing->whereNull('removed_at')->keys()->all();
        $added = array_values(array_diff($ids, $current));
        $removed = array_values(array_diff($current, $ids));
        if ($removed && Employee::where('user_id', $target->created_by)->whereIn('id', $removed)->exists()) {
            throw ValidationException::withMessages(['employee_ids' => 'Pembuat Target harus tetap menjadi anggota.']);
        }
        if ($added && $this->eligible()->whereIn('id', $added)->orderBy('id')->lockForUpdate()->get()->count() !== count($added)) {
            throw ValidationException::withMessages(['employee_ids' => 'Pilih karyawan aktif dengan profil lengkap.']);
        }
        if ($removed && $target->tasks()->where('status','!=','completed')
            ->whereHas('assignees',fn($q)=>$q->whereIn('employees.id',$removed))->exists()) {
            throw ValidationException::withMessages(['employee_ids'=>'Alihkan tugas aktif sebelum melepas anggota.']);
        }
        foreach ($removed as $id) {
            $existing[$id]->forceFill(['removed_at' => now(), 'removed_by' => $actor->id])->saveOrFail();
        }
        foreach ($added as $id) {
            $assignment = $existing->get($id) ?? $target->assignments()->make(['employee_id' => $id]);
            $assignment->forceFill(['added_by' => $actor->id, 'removed_at' => null, 'removed_by' => null])->saveOrFail();
        }

        return compact('added','removed');
    }
}
