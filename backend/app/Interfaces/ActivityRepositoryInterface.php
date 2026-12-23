<?php

namespace App\Interfaces;

interface ActivityRepositoryInterface
{
    public function visible(\App\Models\User $actor, array $filters = []): \Illuminate\Database\Eloquent\Builder;

    public function index($limit = 10, ?int $employeeId = null);
    public function getById(string $id);
    public function store(array $data);
    public function update(array $data, string $id);
    public function delete(string $id);
}
