<?php

namespace App\Repositories;

use App\Interfaces\ActivityRepositoryInterface;
use App\Models\Activity;

class ActivityRepository implements ActivityRepositoryInterface
{
    public function index($limit = 10)
    {
        return Activity::with('assignment.target', 'assignment.employee.user')->latest()->paginate($limit);
    }

    public function getById(string $id)
    {
        return Activity::with('assignment.target', 'assignment.employee.user')->findOrFail($id);
    }

    public function store(array $data)
    {
        return Activity::create($data);
    }

    public function update(array $data, string $id)
    {
        $activity = Activity::findOrFail($id);

        $activity->fill($data);

        if ($activity->isDirty()) {
            $activity->save();
        }

        return $activity;
    }

    public function delete(string $id)
    {
        $activity = Activity::findOrFail($id);

        return $activity->delete();
    }
}
