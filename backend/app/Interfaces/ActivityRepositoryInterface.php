<?php

namespace App\Interfaces;

interface ActivityRepositoryInterface
{
    public function index($limit = 10);
    public function getById(string $id);
    public function store(array $data);
    public function update(array $data, string $id);
    public function delete(string $id);
}
