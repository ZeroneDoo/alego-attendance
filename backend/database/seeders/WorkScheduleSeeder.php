<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class WorkScheduleSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('work_schedules')->insertOrIgnore(['id' => 1, 'created_at' => now(), 'updated_at' => now()]);
    }
}
