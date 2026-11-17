<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('daily_reports', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();

            $table->enum('type', [
                'general',
                'marketing',
            ])->default('general');

            $table->date('report_date');

            // General report
            $table->text('summary')->nullable();
            $table->text('obstacles')->nullable();
            $table->text('next_plan')->nullable();

            $table->enum('status', [
                'submitted',
                'missed_report',
            ])->default('submitted');

            $table->dateTime('submitted_at')->nullable();

            $table->timestamps();

            $table->unique([
                'user_id',
                'report_date',
                'type',
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_reports');
    }
};
