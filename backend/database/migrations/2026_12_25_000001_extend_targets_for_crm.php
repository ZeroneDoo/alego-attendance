<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('target_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('name_key', 150)->unique();
            $table->string('color', 7);
            $table->string('icon', 32);
            $table->timestamp('archived_at')->nullable();
            $table->foreignId('archived_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });
        Schema::table('targets', function (Blueprint $table) {
            $table->decimal('target_value', 12, 2)->nullable()->change();
            $table->string('unit')->nullable()->change();
            $table->date('end_date')->nullable()->change();
            $table->string('code', 32)->nullable()->unique();
            $table->foreignId('customer_id')->nullable()->constrained()->restrictOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('target_categories')->restrictOnDelete();
            $table->string('priority', 10)->default('normal');
            $table->string('cover_path')->nullable();
            $table->unsignedBigInteger('revision')->default(1);
            $table->timestamp('archived_at')->nullable();
            $table->foreignId('archived_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->index(['archived_at', 'priority', 'id']);
        });
        DB::table('targets')->select('id')->whereNull('code')->chunkById(200, function ($rows) {
            foreach ($rows as $row) {
                DB::table('targets')->where('id', $row->id)->update(['code' => 'TGT-'.$row->id]);
            }
        });
        Schema::table('targets', function (Blueprint $table) {
            $table->string('code', 32)->nullable(false)->change();
        });
        Schema::table('target_assignments', function (Blueprint $table) {
            $table->foreignId('added_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamp('removed_at')->nullable();
            $table->foreignId('removed_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->index(['employee_id', 'removed_at', 'target_id']);
        });
    }

    public function down(): void
    {
        throw new LogicException('Pemulihan Target memerlukan rekonsiliasi riwayat dan data opsional.');
    }
};
