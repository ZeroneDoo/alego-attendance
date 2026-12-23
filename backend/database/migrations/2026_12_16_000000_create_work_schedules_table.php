<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Inline CHECK constraints work on both MySQL 8 and SQLite.
        DB::statement(<<<'SQL'
            CREATE TABLE work_schedules (
                id BIGINT UNSIGNED NOT NULL PRIMARY KEY CHECK (id = 1),
                start_time TIME NOT NULL DEFAULT '09:00:00',
                end_time TIME NOT NULL DEFAULT '16:00:00',
                timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Jakarta' CHECK (timezone = 'Asia/Jakarta'),
                created_at TIMESTAMP NULL,
                updated_at TIMESTAMP NULL,
                CHECK (start_time >= '00:00:00' AND start_time < end_time AND end_time < '24:00:00')
            )
        SQL);

        DB::table('work_schedules')->insert(['id' => 1, 'created_at' => now(), 'updated_at' => now()]);
    }

    public function down(): void
    {
        Schema::dropIfExists('work_schedules');
    }
};
