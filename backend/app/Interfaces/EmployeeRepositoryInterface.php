<?php

namespace App\Interfaces;

interface EmployeeRepositoryInterface
{
    public function index(array $params = []);

    public function getById(string $id);

    public function getByUserId(string $userId);

    public function store(array $data);

    public function update(array $data, string $id);
}
