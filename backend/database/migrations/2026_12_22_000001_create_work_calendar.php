<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('working_week_versions', function (Blueprint $table) {
            $table->date('effective_from')->primary();
            $table->json('days');
        });
        DB::table('working_week_versions')->insert([
            'effective_from' => now('Asia/Jakarta')->toDateString(),
            'days' => json_encode(range(1, 5)),
        ]);
        Schema::create('company_holidays', function (Blueprint $table) {
            $table->id();
            $table->date('date')->unique();
            $table->string('name', 120);
            $table->string('description', 500)->nullable();
        });
    }
};
