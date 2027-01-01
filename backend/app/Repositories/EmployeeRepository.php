<?php

namespace App\Repositories;

use App\Interfaces\EmployeeRepositoryInterface;
use App\Models\Employee;
use Illuminate\Database\Eloquent\Builder;

class EmployeeRepository implements EmployeeRepositoryInterface
{
    private function visibleProfiles(): Builder
    {
        return Employee::whereHas('user', fn ($user) => $user
            ->where('role', 'employee')->whereIn('role', auth()->user()->managedRoles()));
    }

    public function index(array $params = [])
    {
        return $this->visibleProfiles()
            ->when(($params['archived'] ?? '0') === '1', fn ($q) => $q->whereNotNull('archived_at'), fn ($q) => $q->whereNull('archived_at'))
            ->when(($params['operational'] ?? '0') === '1', fn ($q) => $q->complete()->whereHas('user', fn ($u) => $u->where('is_active', true)))
            ->with(['user', 'division'])

            // Keyword Search
            ->when(! empty($params['search']), function ($query) use ($params) {
                $search = $params['search'];

                $query->where(function ($q) use ($search) {

                    // Search pada tabel employees
                    $q->where('employee_code', 'like', "%{$search}%")
                        ->orWhere('position', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")

                        // Search pada relasi users
                        ->orWhereHas('user', function ($userQuery) use ($search) {
                            $userQuery->where('name', 'like', "%{$search}%")
                                ->orWhere('email', 'like', "%{$search}%");
                        })

                        // Search pada relasi divisions
                        ->orWhereHas('division', function ($divisionQuery) use ($search) {
                            $divisionQuery->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when(
                isset($params['status']) && $params['status'] !== 'all',
                fn ($query) => $query->whereHas('user', function ($userQuery) use ($params) {
                    $userQuery->where(
                        'is_active',
                        $params['status'] === 'active'
                    );
                })
            )

            // Filter Role
            ->when(
                ! empty($params['role']) && $params['role'] !== 'all',
                function ($query) use ($params) {
                    $query->whereHas('user', function ($userQuery) use ($params) {
                        $userQuery->where('role', $params['role']);
                    });
                }
            )

            // Filter Division
            ->when(
                ! empty($params['division_id']) && $params['division_id'] !== 'all',
                function ($query) use ($params) {
                    $query->where('division_id', $params['division_id']);
                }
            )

            ->latest()
            ->paginate(max(1, min(100, (int) ($params['per_page'] ?? 10))));
    }

    public function getById(string $id, array|string $relations = ['user', 'division'])
    {
        return $this->visibleProfiles()->with($relations)->findOrFail($id);
    }

    public function getByUserId(string $userId, array $relations = ['user', 'division'])
    {
        return Employee::with($relations)
            ->where('user_id', $userId)
            ->firstOrFail();
    }

    public function store(array $data)
    {
        $employee = Employee::create([
            'user_id' => $data['user_id'],
            'division_id' => $data['division_id'] ?? null,
            'employee_code' => null,
            'position' => $data['position'] ?? null,
            'phone' => $data['phone'] ?? null,
            'avatar' => $data['avatar'] ?? null,
            'join_date' => $data['join_date'] ?? null,
        ]);

        $employee->update([
            'employee_code' => 'EMP'.str_pad(
                (string) $employee->id,
                4,
                '0',
                STR_PAD_LEFT
            ),
        ]);

        return $employee->load('user', 'division');
    }

    public function update(array $data, string $id)
    {
        $employee = Employee::lockForUpdate()->findOrFail($id);
        abort_if($employee->archived_at, 409, 'Pulihkan profil terlebih dahulu.');
        $employee->update(collect($data)->only(['division_id', 'position', 'phone', 'avatar', 'join_date'])->all());

        return $employee->fresh(['user', 'division']);
    }
}
