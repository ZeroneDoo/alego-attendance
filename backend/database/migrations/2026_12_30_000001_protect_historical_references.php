<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const LINKS = [
        ['employees', 'user_id', 'users', 'cascade'],
        ['employees', 'division_id', 'divisions', 'set null'],
        ['attendances', 'employee_id', 'employees', 'cascade'],
        ['target_assignments', 'target_id', 'targets', 'cascade'],
        ['activities', 'target_assignment_id', 'target_assignments', 'cascade'],
    ];

    public function up(): void
    {
        $this->apply(true);
    }

    public function down(): void
    {
        $this->apply(false);
    }

    private function apply(bool $protect): void
    {
        $sqlite = DB::getDriverName() === 'sqlite';
        if (!$sqlite && (DB::getDriverName() !== 'mysql' || !DB::selectOne('SELECT @@foreign_key_checks AS enabled')->enabled)) {
            throw new RuntimeException('MySQL foreign key checks required.');
        }

        $changes = [];
        foreach (self::LINKS as [$table, $column, $parent, $original]) {
            $legacy = "{$table}_{$column}_foreign";
            $guard = "protect_{$table}_{$column}";
            $key = collect(Schema::getForeignKeys($table))->sole(fn ($fk) => $fk['columns'] === [$column]);
            if ($key['foreign_table'] !== $parent || $key['foreign_columns'] !== ['id']
                || !in_array($key['on_update'], ['no action', 'restrict'], true)
                || DB::table($table)->leftJoin($parent, "$parent.id", "$table.$column")
                    ->whereNotNull("$table.$column")->whereNull("$parent.id")->exists()) {
                throw new RuntimeException("Review $table.$column before migration.");
            }

            // SQLite rebuilds tables to change foreign keys, risking dependent triggers.
            if ($sqlite) {
                $changes[] = $protect
                    ? "CREATE TRIGGER IF NOT EXISTS $guard BEFORE DELETE ON $parent
                        WHEN EXISTS (SELECT 1 FROM $table WHERE $column = OLD.id)
                        BEGIN SELECT RAISE(ABORT, 'Protected history'); END"
                    : "DROP TRIGGER IF EXISTS $guard";
                continue;
            }

            $protected = $key['name'] === $guard && $key['on_delete'] === 'restrict';
            if (!$protected && ($key['name'] !== $legacy || $key['on_delete'] !== $original)) {
                throw new RuntimeException("Unexpected constraint on $table.$column.");
            }
            if ($protected === $protect) {
                continue;
            }
            $name = $protect ? $guard : $legacy;
            $action = $protect ? 'RESTRICT' : $original;
            $changes[$table][] = "DROP FOREIGN KEY `{$key['name']}`, ADD CONSTRAINT `$name`
                FOREIGN KEY (`$column`) REFERENCES `$parent` (id) ON DELETE $action";
        }

        foreach ($changes as $table => $sql) {
            DB::statement($sqlite ? $sql : "ALTER TABLE `$table` ".implode(', ', $sql));
        }
    }
};
