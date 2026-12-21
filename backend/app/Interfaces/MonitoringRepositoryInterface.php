<?php

namespace App\Interfaces;

interface MonitoringRepositoryInterface
{
    public function report(string $section, array $filters): array;
}
