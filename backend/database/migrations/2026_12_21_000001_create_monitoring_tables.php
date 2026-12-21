<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('monitor_requests', function (Blueprint $t) {
            $t->unsignedBigInteger('bucket');
            $t->string('route', 190);
            $t->string('method', 10);
            foreach (['hits', 'success', 'client_errors', 'server_errors', 'elapsed_ms', 'b50', 'b100', 'b250', 'b500', 'b750', 'b1000', 'b1500', 'b2000', 'b3000', 'b5000', 'b10000', 'overflow'] as $field) {
                $t->unsignedBigInteger($field)->default(0);
            }
            $t->primary(['bucket', 'route', 'method']);
        });
        Schema::create('monitor_visits', function (Blueprint $t) {
            $t->unsignedBigInteger('bucket');
            $t->char('visitor', 64);
            $t->string('role', 20);
            $t->unsignedBigInteger('views');
            $t->unsignedBigInteger('last_seen')->index();
            $t->primary(['bucket', 'visitor', 'role']);
        });
        Schema::create('monitor_failures', function (Blueprint $t) {
            $t->unsignedBigInteger('bucket');
            $t->char('source', 64);
            $t->unsignedInteger('hits');
            $t->primary(['bucket', 'source']);
        });
        Schema::create('monitor_state', function (Blueprint $t) {
            $t->unsignedInteger('id')->primary();
            $t->unsignedBigInteger('started');
            $t->unsignedBigInteger('heartbeat')->nullable();
        });
        DB::table('monitor_state')->insert(['id' => 1, 'started' => now()->timestamp]);
        Schema::create('monitor_alerts', function (Blueprint $t) {
            $t->id();
            $t->string('category', 40);
            $t->string('severity', 12);
            $t->string('summary', 160);
            $t->unsignedBigInteger('opened_at')->index();
            $t->unsignedBigInteger('last_seen')->index();
            $t->unsignedBigInteger('resolved_at')->nullable()->index();
            $t->unsignedInteger('occurrences');
            $t->index(['category', 'last_seen']);
        });
    }
};
