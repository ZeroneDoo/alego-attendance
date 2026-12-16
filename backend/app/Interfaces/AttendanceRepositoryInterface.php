<?php

namespace App\Interfaces;

interface AttendanceRepositoryInterface
{
    public function index(array $filters);

    public function monitoring(array $filters);

    public function getById(string $id);

    public function getByEmployeeAndDate(string $employeeId, string $date);

    public function getMyAttendance(string $employeeId, array $filters);

    public function calendar(string $employeeId, string $start, string $end);

    public function getMyAttendanceById(string $employeeId, string $id);

    public function checkIn(string $employeeId, array $data);

    public function checkOut(string $employeeId, array $data);
}
