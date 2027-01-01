<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $admins = DB::table('users')->whereRaw("LOWER(TRIM(role)) = 'super_admin'")->pluck('role');
        if (DB::table('users')->exists() && $admins->all() !== ['super_admin']) {
            throw new RuntimeException('Review existing Super Admin identities before migration.');
        }

        $sqlite = DB::getDriverName() === 'sqlite';
        DB::statement("CREATE UNIQUE INDEX users_single_super_admin ON users
            ((CASE WHEN LOWER(TRIM(role)) = 'super_admin' THEN 1 ELSE NULL END))");

        $role = $sqlite ? 'NEW.role' : 'BINARY NEW.role';
        $invalid = "LOWER(TRIM(NEW.role)) = 'super_admin' AND ($role <> 'super_admin' OR NEW.is_active <> 1)";
        $rules = [
            'insert' => $invalid,
            'update' => "($invalid) OR (OLD.role = 'super_admin' AND ($role <> 'super_admin' OR NEW.id <> OLD.id))",
            'delete' => "OLD.role = 'super_admin'",
        ];
        foreach ($rules as $operation => $condition) {
            $reject = $sqlite
                ? "WHEN $condition BEGIN SELECT RAISE(ABORT, 'Protected Super Admin'); END"
                : "BEGIN IF $condition THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Protected Super Admin'; END IF; END";
            DB::unprepared("CREATE TRIGGER protect_super_admin_$operation BEFORE $operation ON users FOR EACH ROW $reject");
        }
    }

    public function down(): void
    {
        foreach (['insert', 'update', 'delete'] as $operation) {
            DB::unprepared("DROP TRIGGER IF EXISTS protect_super_admin_$operation");
        }
        DB::statement('DROP INDEX users_single_super_admin'.(DB::getDriverName() === 'mysql' ? ' ON users' : ''));
    }
};
