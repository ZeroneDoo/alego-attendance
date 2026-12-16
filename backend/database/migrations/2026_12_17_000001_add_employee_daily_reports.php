<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::table('daily_reports')->exists()) {
            throw new RuntimeException('Daily Report lama memerlukan persetujuan pemetaan sebelum migrasi.');
        }
        Schema::table('daily_reports', function (Blueprint $table) {
            $table->foreignId('employee_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->text('description');
            $table->dateTime('deadline_at_submission');
            $table->unique(['employee_id', 'report_date']);
        });
        Schema::create('daily_schedule_snapshots', function (Blueprint $table) {
            $table->date('schedule_date')->primary();
            $table->time('start_time');
            $table->time('end_time');
        });
        $schedule = DB::table('work_schedules')->where('id', 1)->first();
        DB::table('daily_schedule_snapshots')->insert(['schedule_date' => now('Asia/Jakarta')->toDateString(), 'start_time' => $schedule->start_time, 'end_time' => $schedule->end_time]);
        Schema::create('daily_report_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('daily_report_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->text('note');
            $table->timestamps();
            $table->index(['daily_report_id', 'id']);
        });
    }

    public function down(): void
    {
        throw new RuntimeException('Forward only: preserve historical reports, notes and deadlines.');
    }
};
