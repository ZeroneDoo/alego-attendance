<?php

namespace App\Repositories;

use App\Interfaces\CalendarRepositoryInterface;
use Illuminate\Support\Facades\DB;

class CalendarRepository implements CalendarRepositoryInterface
{
    public function versions(string $start, string $end): array
    {
        return DB::table('working_week_versions')->whereBetween('effective_from', [$start,$end])
            ->pluck('days','effective_from')->all();
    }

    public function holidayNames(string $start, string $end): array
    {
        return DB::table('company_holidays')->whereBetween('date', [$start,$end])->pluck('name','date')->all();
    }

    public function days(string $date): ?array
    {
        $json = DB::table('working_week_versions')->where('effective_from', '<=', $date)
            ->orderByDesc('effective_from')->value('days');

        return $json === null ? null : json_decode($json, true, flags: JSON_THROW_ON_ERROR);
    }

    public function setDays(string $date, array $days): void
    {
        DB::table('working_week_versions')->updateOrInsert(['effective_from' => $date], ['days' => json_encode($days)]);
    }

    public function holidays(int $year): array
    {
        return DB::table('company_holidays')->whereBetween('date', ["$year-01-01", "$year-12-31"])
            ->orderBy('date')->get()->all();
    }

    public function holiday(string $date): ?object
    {
        return DB::table('company_holidays')->where('date', $date)->first();
    }

    public function lock(int $id): array
    {
        return (array) DB::table('company_holidays')->where('id', $id)->lockForUpdate()->firstOrFail();
    }

    public function save(?int $id, ?array $fields): int
    {
        $table = DB::table('company_holidays');
        if ($id === null) {
            return $table->insertGetId($fields);
        }
        $table->where('id', $id);
        if ($fields === null) {
            $table->delete();
        } else {
            $table->update($fields);
        }

        return $id;
    }
}
