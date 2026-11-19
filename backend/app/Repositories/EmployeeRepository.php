<?php

namespace App\Repositories;

use App\Interfaces\EmployeeRepositoryInterface;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class EmployeeRepository implements EmployeeRepositoryInterface
{
    public function index(array $params = [])
    {
        return Employee::query()
            ->with(['user', 'division'])

            // Keyword Search
            ->when(!empty($params['search']), function ($query) use ($params) {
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
                fn($query) => $query->whereHas('user', function ($userQuery) use ($params) {
                    $userQuery->where(
                        'is_active',
                        $params['status'] === 'active'
                    );
                })
            )

            // Filter Role
            ->when(
                !empty($params['role']) && $params['role'] !== 'all',
                function ($query) use ($params) {
                    $query->whereHas('user', function ($userQuery) use ($params) {
                        $userQuery->where('role', $params['role']);
                    });
                }
            )

            // Filter Division
            ->when(
                !empty($params['division_id']) && $params['division_id'] !== 'all',
                function ($query) use ($params) {
                    $query->where('division_id', $params['division_id']);
                }
            )

            ->latest()
            ->paginate($params['per_page'] ?? 10);
    }

    public function getById(string $id, array | string $relations = ['user', 'division'])
    {
        return Employee::with($relations)->findOrFail($id);
    }

    public function getByUserId(string $userId, array $relations = ['user', 'division'])
    {
        return Employee::with($relations)
            ->where('user_id', $userId)
            ->firstOrFail();
    }

    public function store(array $data)
    {
        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
            'is_active' => true,
        ]);

        $employee = Employee::create([
            'user_id' => $user->id,
            'division_id' => $data['division_id'] ?? null,
            'employee_code' => null,
            'position' => $data['position'] ?? null,
            'phone' => $data['phone'] ?? null,
            'avatar' => $data['avatar'] ?? null,
            'join_date' => $data['join_date'] ?? null,
        ])->load('user', 'division');

        $employee->update([
            'employee_code' => 'EMP' . str_pad(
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
        $employee = $this->getById($id, 'user');

        $userData = collect($data)->only([
            'name',
            'email',
            'role',
            'is_active',
        ])->toArray();

        $profileData = collect($data)->only([
            'division_id',
            'employee_code',
            'position',
            'phone',
            'avatar',
            'join_date',
        ])->toArray();

        if (!empty($userData)) {
            $employee->user->fill($userData);

            if ($employee->user->isDirty()) {
                $employee->user->save();
            }
        }

        if (!empty($profileData)) {
            $employee->fill($profileData);

            if ($employee->isDirty()) {
                $employee->save();
            }
        }

        return $employee->fresh(['user', 'division']);
    }

    public function delete(string $id)
    {
        $employee = $this->getById($id, 'user');
        $user = User::find($employee->user_id);

        $employee->user->delete();
        return true;
    }

    public function toggleActive(string $id, bool $isActive)
    {
        return DB::transaction(function () use ($id, $isActive) {
            $employee = $this->getById($id);
            $employee->user->update(['is_active' => $isActive]);
            return $employee->load('user', 'division');
        });
    }
}
