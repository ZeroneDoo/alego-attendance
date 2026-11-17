<?php

namespace App\Repositories;

use App\Interfaces\TargetRepositoryInterface;
use App\Models\Target;

class TargetRepository implements TargetRepositoryInterface
{
    public function index($limit = 10)
    {
        return Target::with('creator', 'assignments.employee.user', 'assignments.activities')->latest()->paginate($limit);
    }

    public function getById(string $id)
    {
        return Target::with('creator', 'assignments.employee.user', 'assignments.activities')->findOrFail($id);
    }

    public function store(array $data)
    {
        $employeeIds = $data['employee_ids'];
        unset($data['employee_ids']);


        $target = Target::create($data);

        $target->assignments()->createMany(
            collect($employeeIds)->map(fn($employeeId) => [
                'employee_id' => $employeeId,
                'status' => 'assigned',
            ])->all()
        );

        return $target->load('assignments.employee.user');
    }

    // public function update(array $data, string $id)
    // {
    //     $target = Target::findOrFail($id);

    //     $employeeIds = $data['employee_ids'] ?? null;
    //     unset($data['employee_ids']);

    //     $target->fill($data);

    //     if ($target->isDirty()) {
    //         $target->save();
    //     }

    //     // Sinkronisasi daftar karyawan jika employee_ids dikirim.
    //     if ($employeeIds !== null) {
    //         $target->assignments()->sync(
    //             collect($employeeIds)->mapWithKeys(fn($employeeId) => [
    //                 $employeeId => ['status' => 'assigned'],
    //             ])->all()
    //         );
    //     }

    //     return $target->load('assignments.employee.user');
    // }

    public function update(array $data, string $id)
    {
        $target = Target::findOrFail($id);

        $target->fill($data);

        if ($target->isDirty()) {
            $target->save();
        }

        return $target->load('assignments.employee.user');
    }

    public function delete(string $id)
    {
        $target = Target::findOrFail($id);

        return $target->delete();
    }
}
