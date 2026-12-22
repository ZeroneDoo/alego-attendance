<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('activities', function (Blueprint $t) {
            $t->unsignedBigInteger('target_assignment_id')->nullable()->change();
        });
        Schema::table('activities', function (Blueprint $t) {
            $t->foreignId('target_id')->nullable()->constrained()->restrictOnDelete();
            $t->foreignId('customer_id')->nullable()->constrained()->restrictOnDelete();
            $t->foreign(['target_id','task_id'])->references(['target_id','id'])->on('tasks')->restrictOnDelete();
            foreach (['created_by', 'updated_by', 'deleted_by'] as $key) {
                $t->foreignId($key)->nullable()->constrained('users')->restrictOnDelete();
            }
            $t->string('type', 24)->nullable();
            $t->time('activity_time')->nullable();
            $t->text('outcome')->nullable();
            $t->text('follow_up_notes')->nullable();
            $t->date('follow_up_date')->nullable();
            $t->softDeletes();
            foreach (['target_id','customer_id','task_id'] as $key) {
                $t->index([$key,'deleted_at','activity_date','id']);
            }
        });

        Schema::create('activity_attachments', function (Blueprint $t) {
            $t->id();
            $t->foreignId('activity_id')->constrained()->restrictOnDelete();
            $t->foreignId('uploaded_by')->constrained('users')->restrictOnDelete();
            $t->string('path', 160)->unique();
            $t->string('mime', 64);
            $t->unsignedInteger('size');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        throw new LogicException('Riwayat aktivitas harus dipertahankan.');
    }
};
