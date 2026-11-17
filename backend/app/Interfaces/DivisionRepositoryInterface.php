<?php

namespace App\Interfaces;

interface DivisionRepositoryInterface
{
    public function index(array $params = []);
    public function getById(string $id);
    public function store(array $data);
    public function update(array $data, string $id);
    public function delete(string $id);
}
