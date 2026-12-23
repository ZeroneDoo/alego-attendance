<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('customer_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120)->unique();
            $table->string('name_key', 150)->unique();
            $table->text('description')->nullable();
            $table->timestamp('archived_at')->nullable();
            $table->foreignId('archived_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name', 160);
            $table->string('name_key', 200)->index();
            $table->foreignId('category_id')->constrained('customer_categories')->restrictOnDelete();
            $table->enum('status', ['prospect', 'active', 'inactive'])->default('prospect');
            foreach (['logo_path', 'pic', 'email', 'province', 'city', 'source'] as $field) {
                $table->string($field)->nullable();
            }
            $table->string('whatsapp', 15)->nullable()->index();
            foreach (['instagram', 'tiktok', 'facebook', 'website', 'maps_url', 'address', 'notes'] as $field) {
                $table->text($field)->nullable();
            }
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('archived_at')->nullable();
            $table->foreignId('archived_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamps();
            $table->index(['archived_at', 'status', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('customers');
        Schema::dropIfExists('customer_categories');
    }
};
