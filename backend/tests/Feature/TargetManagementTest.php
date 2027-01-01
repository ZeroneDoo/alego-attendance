<?php

namespace Tests\Feature;

use App\Models\Division;
use App\Models\Target;
use App\Models\TargetAssignment;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TargetManagementTest extends TestCase
{
    private User $owner;

    private User $member;

    private User $admin;

    private User $super;

    private User $operator;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertTrue(app()->environment('testing'));
        config(['database.default' => 'sqlite', 'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.url' => null, 'cache.default' => 'array', 'monitoring.enabled' => false]);
        DB::purge('sqlite');
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        $legacy = $this->name() === 'test_legacy_migration';
        $options = ['--no-interaction' => true];
        if ($legacy) {
            $options['--realpath'] = true;
            $options['--path'] = array_values(array_filter(glob(database_path('migrations/*.php')), fn ($p) => basename($p) < '2026_12_25_000001_extend_targets_for_crm.php'));
        }
        $this->artisan('migrate', $options)->assertSuccessful();
        Storage::fake('local');
        $this->owner = $this->account('employee');
        $this->member = $this->account('employee');
        $this->admin = $this->account('admin');
        $this->super = $this->account('super_admin');
        $this->operator = $this->account('operator');
        Sanctum::actingAs($this->owner);
    }

    private function account(string $role): User
    {
        $code = bin2hex(random_bytes(5));
        $user = User::create(['role' => $role, 'name' => $code, 'email' => $code.'@example.test', 'password' => null, 'is_active' => true]);
        if ($role === 'employee') {
            $user->employee()->create(['employee_code' => $code, 'position' => 'Staf', 'join_date' => '2026-01-01',
                'division_id' => Division::create(['name' => $code])->id]);
        }

        return $user;
    }

    public function test_legacy_migration(): void
    {
        $id = DB::table('targets')->insertGetId(['title' => 'Lama', 'target_value' => 88, 'unit' => 'Unit',
            'start_date' => '2025-01-01', 'end_date' => '2025-12-31', 'created_by' => $this->admin->id]);
        $assignment = DB::table('target_assignments')->insertGetId(['target_id' => $id, 'employee_id' => $this->owner->employee->id]);
        DB::table('activities')->insert(['target_assignment_id' => $assignment, 'title' => 'Lama', 'activity_date' => '2025-03-01']);
        $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
        $this->assertDatabaseHas('targets', ['id' => $id, 'code' => 'TGT-'.$id, 'target_value' => 88, 'unit' => 'Unit']);
        $this->assertSame(1, TargetAssignment::findOrFail($assignment)->activities()->count());
        $this->getJson('/api/targets/'.$id)->assertOk()->assertJsonCount(1, 'data.members');
        $this->assertEmpty(DB::select('PRAGMA foreign_key_check'));
        $this->getJson('/api/activities')->assertOk()->assertJsonPath('data.total', 1);
        Sanctum::actingAs($this->member);
        $this->getJson('/api/activities')->assertOk()->assertJsonPath('data.total', 0);
    }

    public function test_owner_membership_and_history(): void
    {
        $ids = [$this->owner->employee->id, $this->member->employee->id];
        $this->assertNotSame($this->owner->employee->division_id, $this->member->employee->division_id);
        $this->postJson('/api/targets', ['title' => 'Awal', 'employee_ids' => [1, 1]])->assertUnprocessable();
        $this->postJson('/api/targets', ['title' => 'Awal', 'status' => 'completed'])->assertUnprocessable();
        $this->postJson('/api/targets', ['title' => 'Awal', 'employee_ids' => [$ids[1]]])->assertCreated();
        $this->getJson('/api/targets/1')->assertJsonCount(2, 'data.members')->assertJsonPath('data.status', 'todo')
            ->assertJsonPath('data.progress_percent', 0)->assertJsonPath('data.priority', 'normal')
            ->assertJsonPath('data.start_date', now('Asia/Jakarta')->toDateString());
        $assignment = TargetAssignment::where('employee_id', $ids[1])->firstOrFail();
        $this->putJson('/api/targets/1', ['revision' => 1, 'title' => 'Tes', 'employee_ids' => []])->assertUnprocessable();
        Sanctum::actingAs($this->member);
        $this->getJson('/api/targets/1')->assertOk();
        $this->putJson('/api/targets/1', ['revision' => 1, 'title' => 'Ubah'])->assertForbidden();
        $this->postJson('/api/targets/1/archive', ['revision' => 1])->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->putJson('/api/targets/1', ['revision' => 1, 'title' => 'Tes', 'employee_ids' => [$ids[0]]])->assertOk();
        $this->putJson('/api/targets/1', ['revision' => 1, 'title' => 'Usang'])->assertConflict();
        $this->assertNotNull($assignment->fresh()->removed_at);
        Sanctum::actingAs($this->member);
        $this->getJson('/api/targets/1')->assertNotFound();
        $this->getJson('/api/targets')->assertJsonPath('data.total', 0);
        Sanctum::actingAs($this->admin);
        $this->putJson('/api/targets/1', ['revision' => 2, 'title' => 'Tes', 'employee_ids' => $ids])->assertOk();
        $this->assertNull($assignment->fresh()->removed_at);
        $this->assertDatabaseCount('target_assignments', 2);
        Sanctum::actingAs($this->owner);
        $this->postJson('/api/targets/1/archive', ['revision' => 3])->assertOk();
        $this->postJson('/api/targets/1/restore', ['revision' => 4])->assertOk();
        Sanctum::actingAs($this->super);
        $this->postJson('/api/targets/1/restore', ['revision' => 4])->assertForbidden();
        $this->deleteJson('/api/targets/1')->assertStatus(405);
        $this->assertDatabaseHas('activity_logs', ['event' => 'target.restored']);
    }

    public function test_categories_customer_and_filters(): void
    {
        $cat = ['name' => 'Publikasi', 'icon' => 'Flag', 'color' => '#ffaa33'];
        $this->postJson('/api/target-categories', $cat)->assertForbidden();
        Sanctum::actingAs($this->admin);
        $this->postJson('/api/target-categories', $cat)->assertCreated();
        $this->postJson('/api/target-categories', $cat)->assertUnprocessable();
        $this->putJson('/api/target-categories/1', ['icon' => 'Star'] + $cat)->assertOk();
        $this->postJson('/api/customer-categories', ['name' => 'Sekolah'])->assertCreated();
        $this->postJson('/api/customers', ['name' => 'Pelanggan ABC', 'category_id' => 1])->assertCreated();
        $target = ['title' => 'Kegiatan', 'customer_id' => 1, 'category_id' => 1, 'priority' => 'urgent'];
        $this->postJson('/api/targets', $target)->assertCreated();
        $this->getJson('/api/targets?search=ABC&category_id=1&priority=urgent&status=todo')
            ->assertJsonPath('data.total', 1)->assertJsonCount(0, 'data.data.0.members');
        $this->postJson('/api/customers/1/archive')->assertOk();
        $this->postJson('/api/target-categories/1/archive')->assertOk();
        $this->getJson('/api/targets/1')->assertJsonPath('data.customer.name', 'Pelanggan ABC')->assertJsonPath('data.category.icon', 'Star');
        $this->postJson('/api/targets', $target)->assertUnprocessable();
        $this->putJson('/api/targets/1', ['revision' => 1] + $target)->assertOk();
        Sanctum::actingAs($this->owner);
        $this->getJson('/api/target-categories')->assertJsonCount(0, 'data');
        Sanctum::actingAs($this->super);
        $this->postJson('/api/target-categories/1/restore')->assertForbidden();
        $this->postJson('/api/targets', ['title' => 'Lain'])->assertForbidden();
        Sanctum::actingAs($this->admin);
        $this->postJson('/api/target-categories/1/restore')->assertOk();
        $this->postJson('/api/targets', ['title' => 'Lain'])->assertCreated();
        $this->assertSame(2, Target::distinct()->count('code'));
        Sanctum::actingAs($this->operator);
        foreach (['targets', 'targets/1', 'target-members', 'target-categories', 'targets/1/cover'] as $route) {
            $this->getJson('/api/'.$route)->assertForbidden();
        }
        $this->postJson('/api/targets', ['title' => 'Terlarang'])->assertForbidden();
    }

    public function test_cover_and_transaction_rollback(): void
    {
        foreach ([UploadedFile::fake()->createWithContent('a.jpg', 'invalid'), UploadedFile::fake()->image('a.png')->size(5121)] as $bad) {
            $this->postJson('/api/targets', ['title' => 'Uji', 'cover' => $bad])->assertUnprocessable();
        }
        $this->postJson('/api/targets', ['title' => 'Uji', 'cover' => UploadedFile::fake()->image('a.png')])->assertCreated();
        $old = Target::first()->cover_path;
        $this->getJson('/api/targets/1/cover')->assertOk()->assertHeader('Content-Type', 'image/png');
        Sanctum::actingAs($this->member);
        $this->getJson('/api/targets/1/cover')->assertNotFound();
        Sanctum::actingAs($this->super);
        $this->getJson('/api/targets/1/cover')->assertOk();
        Sanctum::actingAs($this->admin);
        $this->putJson('/api/targets/1', ['title' => 'Ubah', 'revision' => 1, 'cover' => UploadedFile::fake()->image('b.jpg')])->assertOk();
        Storage::disk('local')->assertMissing($old);
        $path = Target::first()->cover_path;
        DB::statement("CREATE TRIGGER reject_audit BEFORE INSERT ON activity_logs BEGIN SELECT RAISE(ABORT, 'QA'); END");
        $this->putJson('/api/targets/1', ['title' => 'Batal', 'revision' => 2, 'cover' => UploadedFile::fake()->image('c.png')])->assertStatus(500);
        $this->assertSame([$path],Storage::disk('local')->allFiles('target-covers'));
        $this->assertSame('Ubah',Target::first()->title);
    }
}
