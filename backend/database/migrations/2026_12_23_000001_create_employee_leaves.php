<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employee_leaves', function (Blueprint $t) {
            $t->id();
            $t->foreignId('employee_id')->constrained();
            $t->enum('category', ['permission','sick','leave']);
            $t->date('start_date');
            $t->date('end_date');
            $t->text('reason');
            $t->string('attachment')->nullable();
            $t->foreignId('confirmed_by')->constrained('users');
            $t->timestamp('confirmed_at');
            $t->unsignedInteger('version')->default(1);
            $t->unsignedInteger('duration');
            $t->foreignId('cancelled_by')->nullable()->constrained('users');
            $t->timestamp('cancelled_at')->nullable();
            $t->text('cancellation_reason')->nullable();
            $t->unique(['id','employee_id']);
            $t->index(['employee_id','start_date','end_date']);
        });
        Schema::create('employee_leave_days', function (Blueprint $t) {
            $t->unsignedBigInteger('leave_id');
            $t->unsignedBigInteger('employee_id');
            $t->foreign(['leave_id','employee_id'])->references(['id','employee_id'])->on('employee_leaves');
            $t->unsignedInteger('version');
            $t->date('date');
            $t->date('active_date')->nullable();
            $t->boolean('effective');
            $t->string('holiday')->nullable();
            $t->primary(['leave_id','version','date']);
            $t->unique(['employee_id','active_date']);
            $t->index('active_date');
        });
        Schema::create('employee_leave_history', function (Blueprint $t) {
            $t->id();
            $t->foreignId('leave_id')->constrained('employee_leaves');
            $t->foreignId('actor_id')->constrained('users');
            $t->timestamp('occurred_at');
            $t->string('action', 16);
            $t->text('reason')->nullable();
            $t->json('snapshot');
        });
    }
};
