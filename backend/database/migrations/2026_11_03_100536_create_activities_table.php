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
        Schema::create('activities', function (Blueprint $table) {
            $table->id();

            $table->foreignId('target_assignment_id')
                ->constrained('target_assignments')
                ->cascadeOnDelete();

            $table->string('title');
            $table->text('description')->nullable();
            $table->decimal('result_value', 12, 2)->default(0);
            $table->date('activity_date');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};
