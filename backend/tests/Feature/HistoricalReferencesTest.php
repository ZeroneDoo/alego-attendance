<?php

namespace Tests\Feature;

use App\Models\Division;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\IdentityTestCase;

class HistoricalReferencesTest extends IdentityTestCase
{
    private function blocked(callable $operation, bool $immutable = false): void
    {
        try {
            $operation();
            $this->fail('Expected database rejection');
        } catch (QueryException $error) {
            if ($immutable) {
                $this->assertStringContainsString('Immutable correction', $error->getMessage());
            } else {
                $this->assertSame('23000', $error->errorInfo[0]);
            }
        }
    }

    public function test_historical_references_on_populated_schema(): void
    {
        $migration = require database_path('migrations/2026_12_30_000001_protect_historical_references.php');
        $migration->down();
        $account = fn ($role) => User::create(['role' => $role, 'name' => 'QA', 'is_active' => true,
            'email' => bin2hex(random_bytes(8)).'@example.test', 'password' => null]);
        $admin = $account('admin');
        $actor = $account('admin');
        $employee = $account('employee');
        $division = Division::create(['name' => 'Historical QA']);
        $profile = $employee->employee()->create(['employee_code' => 'QA1', 'position' => 'QA',
            'division_id' => $division->id, 'join_date' => '2026-01-01']);
        $plain = $account('employee')->employee()->create(['employee_code' => 'QA2']);
        $date = '2026-12-01';
        DB::table('attendances')->insert(['employee_id' => $plain->id, 'attendance_date' => $date]);
        $attendance = DB::table('attendances')->insertGetId(['employee_id' => $profile->id,
            'attendance_date' => $date, 'check_in_photo' => 'synthetic.jpg', 'version' => 1, 'corrected' => true]);
        $correction = DB::table('attendance_corrections')->insertGetId(['attendance_id' => $attendance,
            'employee_id' => $profile->id, 'employee_name' => 'QA', 'actor_id' => $actor->id,
            'actor_name' => 'QA', 'actor_role' => 'admin', 'attendance_date' => $date, 'action' => 'update',
            'reason' => 'QA', 'evidence' => '{}', 'version' => 1, 'occurred_at' => now()]);
        $target = DB::table('targets')->insertGetId(['title' => 'QA', 'code' => 'QA1',
            'start_date' => $date, 'created_by' => $admin->id]);
        $assignment = DB::table('target_assignments')->insertGetId(['employee_id' => $profile->id, 'target_id' => $target]);
        DB::table('activities')->insert(['target_assignment_id' => $assignment, 'title' => 'QA', 'activity_date' => $date]);
        $snapshot = fn () => collect(['attendances', 'attendance_corrections', 'targets', 'target_assignments', 'activities'])
            ->mapWithKeys(fn ($table) => [$table => DB::table($table)->orderBy('id')->get()->toJson()])->all();
        $indexes = fn () => collect(['employees', 'attendances', 'attendance_corrections', 'target_assignments', 'activities'])
            ->mapWithKeys(function ($table) {
                $definitions = [];
                foreach (Schema::getIndexes($table) as $index) {
                    // InnoDB can name an implicit supporting index after its replacement FK.
                    $name = preg_replace('/^protect_(.+)$/', '$1_foreign', $index['name']);
                    $index['name'] = $name;
                    $definitions[$name][] = $index;
                }
                return [$table => $definitions];
            })->all();
        $originalIndexes = $indexes();
        $before = $snapshot();
        $migration->up();
        $migration->up();
        $this->assertSame($before, $snapshot());
        $this->assertEquals($originalIndexes, $indexes());
        if ($this->mysql) {
            $this->assertSame(5, collect(['employees','attendances','target_assignments','activities'])
                ->flatMap(fn ($table) => Schema::getForeignKeys($table))
                ->filter(fn ($key) => str_starts_with($key['name'], 'protect_') && $key['on_delete'] === 'restrict')->count());
        }
        $this->blocked(fn () => $plain->delete());
        $this->blocked(fn () => $employee->delete());
        $this->blocked(fn () => $division->delete());
        $this->blocked(fn () => $actor->delete());
        $this->blocked(fn () => DB::table('attendances')->where('id', $attendance)->delete());
        $this->blocked(fn () => DB::table('targets')->where('id', $target)->delete());
        $this->blocked(fn () => DB::table('target_assignments')->where('id', $assignment)->delete());
        $history = DB::table('attendance_corrections')->where('id', $correction);
        $this->blocked(fn () => $history->update(['reason' => 'overwrite']), true);
        $this->blocked(fn () => $history->delete(), true);

        $task = DB::table('tasks')->insertGetId(['target_id' => $target, 'created_by' => $admin->id,
            'title' => 'Open', 'code' => 'QA1', 'position' => 1]);
        DB::table('task_assignees')->insert(['task_id' => $task, 'target_id' => $target,
            'employee_id' => $profile->id, 'assigned_by' => $admin->id, 'assigned_at' => now()]);
        $path = "/api/employees/{$profile->id}/archive";
        $this->withToken($employee->createToken('test')->plainTextToken)->postJson($path)->assertForbidden();
        auth()->forgetGuards();
        $this->withToken($admin->createToken('test')->plainTextToken)->postJson($path)->assertOk();
        $this->deleteJson("/api/divisions/{$division->id}")->assertStatus(409);
        $unused = Division::create(['name' => 'Unused QA']);
        $this->deleteJson("/api/divisions/{$unused->id}")->assertOk();
        $this->assertNotNull($profile->fresh()->archived_at);
        $this->assertSame($division->id, $profile->fresh()->division_id);
        $this->assertSame(0, $employee->tokens()->count());
        $this->assertDatabaseHas('task_assignees', ['task_id' => $task, 'employee_id' => $profile->id]);
        $this->assertDatabaseHas('tasks', ['id' => $task, 'status' => 'todo']);
        $this->assertSame($before, $snapshot());
    }
}
