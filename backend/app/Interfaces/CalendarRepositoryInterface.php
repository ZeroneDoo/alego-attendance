<?php

namespace App\Interfaces;

interface CalendarRepositoryInterface
{
    public function versions(string $start, string $end): array;

    public function holidayNames(string $start, string $end): array;

    public function days(string $date): ?array;

    public function setDays(string $date, array $days): void;

    public function holidays(int $year): array;

    public function holiday(string $date): ?object;

    public function lock(int $id): array;

    public function save(?int $id, ?array $fields): int;
}
