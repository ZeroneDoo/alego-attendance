<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::table('users')->selectRaw('LOWER(TRIM(email)) AS normalized_email')
            ->groupByRaw('LOWER(TRIM(email))')->havingRaw('COUNT(*) > 1')->exists()) {
            throw new RuntimeException('Duplicate normalized login emails. Resolve manually before migration.');
        }

        Schema::table('users', function (Blueprint $table) {
            $table->string('password')->nullable()->change();
        });
        Schema::table('users', function (Blueprint $table) {
            $subject = $table->string('google_subject')->nullable()->unique();
            if (DB::getDriverName() === 'mysql') {
                $subject->charset('ascii')->collation('ascii_bin');
            }
            $table->timestamp('google_linked_at')->nullable();
            $table->timestamp('last_login_at')->nullable();
        });
        Schema::table('personal_access_tokens', function (Blueprint $table) {
            $table->char('session_hash', 64)->nullable()->unique();
            $table->text('encrypted_token')->nullable();
        });
        Schema::table('account_locks', function (Blueprint $table) {
            $table->unsignedBigInteger('revision')->default(0);
        });
        Schema::create('google_login_attempts', function (Blueprint $table) {
            $table->char('nonce_hash', 64)->primary();
            $table->unsignedBigInteger('revision');
            $table->timestamp('issued_at');
            $table->timestamp('consumed_at')->nullable();
        });
    }
};
