<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumns('targets', ['code', 'revision', 'archived_at']) || ! Schema::hasColumn('target_assignments', 'removed_at')) {
            throw new LogicException('Migrasi Target 5.2 diperlukan.');
        }
        Schema::create('tasks', function (Blueprint $t) {
            $t->id();
            $t->string('code', 32)->unique();
            $t->foreignId('target_id')->constrained()->restrictOnDelete();
            $t->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $t->foreignId('parent_id')->nullable();
            $t->string('title');
            $t->text('description')->nullable();
            $t->enum('status', ['todo', 'in_progress', 'completed'])->default('todo');
            $t->enum('priority', ['urgent', 'high', 'normal', 'low'])->default('normal');
            $t->date('start_date')->nullable();
            $t->date('due_date')->nullable();
            $t->bigInteger('position');
            $t->timestamp('completed_at')->nullable();
            $t->foreignId('completed_by')->nullable()->constrained('users')->restrictOnDelete();
            $t->softDeletes();
            $t->foreignId('deleted_by')->nullable()->constrained('users')->restrictOnDelete();
            $t->uuid('deletion_batch')->nullable()->index();
            $t->timestamps();
            $t->unique(['target_id', 'id']);
            $t->foreign(['target_id', 'parent_id'])->references(['target_id', 'id'])->on('tasks')->restrictOnDelete();
            $t->index(['target_id', 'parent_id', 'status', 'position', 'id']);
            $t->index(['target_id', 'deleted_at']);
        });
        Schema::create('labels', function (Blueprint $t) {
            $t->id();
            $t->foreignId('target_id')->constrained()->restrictOnDelete();
            $t->string('name', 100);
            $t->string('name_key', 150);
            $t->string('color', 7);
            $t->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $t->timestamps();
            $t->unique(['target_id', 'id']);
            $t->unique(['target_id', 'name_key']);
        });
        Schema::create('task_assignees', function (Blueprint $t) {
            $t->foreignId('target_id');
            $t->foreignId('task_id');
            $t->foreignId('employee_id');
            $t->foreignId('assigned_by')->constrained('users')->restrictOnDelete();
            $t->timestamp('assigned_at');
            $t->primary(['task_id', 'employee_id']);
            $t->foreign(['target_id', 'task_id'])->references(['target_id', 'id'])->on('tasks')->restrictOnDelete();
            $t->foreign(['target_id', 'employee_id'])->references(['target_id', 'employee_id'])->on('target_assignments')->restrictOnDelete();
        });
        Schema::create('task_labels', function (Blueprint $t) {
            $t->foreignId('target_id');
            $t->foreignId('task_id');
            $t->foreignId('label_id');
            $t->primary(['task_id', 'label_id']);
            $t->foreign(['target_id', 'task_id'])->references(['target_id', 'id'])->on('tasks')->restrictOnDelete();
            $t->foreign(['target_id', 'label_id'])->references(['target_id', 'id'])->on('labels')->restrictOnDelete();
        });
        Schema::table('activities', function (Blueprint $t) {
            $t->foreignId('task_id')->nullable()->constrained()->restrictOnDelete();
        });
    }

    public function down(): void
    {
        throw new LogicException('Riwayat tugas dan bukti harus dipertahankan.');
    }
};
