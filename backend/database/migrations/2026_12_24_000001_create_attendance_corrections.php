<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('attendances', function (Blueprint $t) {
            $t->unsignedInteger('version')->default(0);
            $t->boolean('manual')->default(false);
            $t->boolean('corrected')->default(false);
            $t->boolean('manual_checkout')->default(false);
            $t->dateTime('captured_in_at')->nullable();
            $t->dateTime('captured_out_at')->nullable();
        });
        Schema::create('attendance_corrections', function (Blueprint $t) {
            $t->id();
            $t->foreignId('attendance_id')->constrained();
            $t->foreignId('employee_id')->constrained();
            $t->string('employee_name');
            $t->foreignId('actor_id')->constrained('users');
            $t->string('actor_name');
            $t->string('actor_role', 20);
            $t->date('attendance_date');
            $t->string('action', 24);
            foreach (['before_in','before_out','after_in','after_out'] as $key) {
                $t->dateTime($key)->nullable();
            }
            $t->text('reason')->nullable();
            $t->json('evidence');
            $t->unsignedInteger('version');
            $t->dateTime('occurred_at');
            $t->unique(['attendance_id','version']);
            $t->index(['employee_id','attendance_date']);
            $t->index(['attendance_date','action']);
        });
        foreach (['UPDATE', 'DELETE'] as $operation) {
            $name = 'protect_correction_'.strtolower($operation);
            $reject = DB::getDriverName() === 'sqlite'
                ? "BEGIN SELECT RAISE(ABORT, 'Immutable correction'); END"
                : "SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Immutable correction'";
            DB::unprepared("CREATE TRIGGER $name BEFORE $operation ON attendance_corrections FOR EACH ROW $reject");
        }
    }
};
