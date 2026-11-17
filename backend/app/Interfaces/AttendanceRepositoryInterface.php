<?php

namespace App\Interfaces;

interface AttendanceRepositoryInterface
{
    public function index($limit = 10);

    public function getById(string $id);

    public function getByEmployeeAndDate(
        string $employeeId,
        string $date
    );

    public function getMyAttendance(
        string $employeeId,
        $limit = 10
    );

    public function getMyAttendanceById(
        string $employeeId,
        string $id
    );

    public function checkIn(
        string $employeeId,
        array $data
    );

    public function checkOut(
        string $employeeId,
        array $data
    );

    public function store(array $data);

    public function update(array $data, string $id);

    public function delete(string $id);
}
