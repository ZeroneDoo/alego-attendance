<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Division;
use App\Models\Target;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Group;
use Tests\TestCase;

class TaskWorkflowTest extends TestCase
{
    private User $owner;

    private User $member;

    private User $other;

    private User $admin;

    private Target $target;

    private string $url;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertTrue(app()->environment('testing'));
        config(['monitoring.enabled' => false, 'cache.default' => 'array']);
        if (getenv('QA53')) {
            $this->assertSame('mysql', DB::getDriverName());
            $this->assertSame('127.0.0.1', DB::connection()->getConfig('host'));
            $this->assertSame('19553', (string) DB::connection()->getConfig('port'));
            $state = DB::selectOne('select database() as db, @@port as port, @@datadir as dir, version() as ver');
            $this->assertSame('alego_qa53_d0c741e1', $state->db);
            $this->assertSame(19553, (int) $state->port);
            $this->assertStringStartsWith('8.', $state->ver);
            $this->assertDirectoryExists(getenv('QA53').'/data');
            $this->assertSame(realpath(getenv('QA53').'/data'), realpath($state->dir));
        } else {
            config(['database.default' => 'sqlite', 'database.connections.sqlite.database' => ':memory:',
                'database.connections.sqlite.url' => null]);
            DB::purge('sqlite');
            $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        }
        $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
        $this->owner = $this->account('employee');
        $this->member = $this->account('employee');
        $this->other = $this->account('employee');
        $this->admin = $this->account('admin');
        Sanctum::actingAs($this->owner);
        $this->target = $this->newTarget([$this->member->employee->id]);
        $this->url = '/api/targets/'.$this->target->id;
    }

    private function account(string $role): User
    {
        $code = bin2hex(random_bytes(6));
        $user = User::create(['role' => $role, 'name' => $code, 'email' => $code.'@example.test', 'password' => null, 'is_active' => true]);
        if ($role === 'employee') {
            $user->employee()->create(['employee_code' => $code, 'position' => 'Staf', 'join_date' => '2026-01-01',
                'division_id' => Division::create(['name' => $code])->id]);
        }

        return $user;
    }

    private function newTarget(array $ids = []): Target
    {
        return Target::findOrFail($this->postJson('/api/targets', ['title' => 'QA', 'employee_ids' => $ids,
            'start_date' => '2026-01-01', 'end_date' => '2026-01-31'])->assertCreated()->json('data.id'));
    }

    private function rev(): array
    {
        return ['revision' => $this->target->refresh()->revision];
    }

    private function makeTask(array $data = []): int
    {
        return $this->postJson($this->url.'/tasks', $data + $this->rev() + ['title' => 'Pekerjaan'])->assertCreated()->json('data.id');
    }

    private function action(int $id, string $action, array $data = [])
    {
        return $this->postJson($this->url."/tasks/$id/$action", $data + $this->rev());
    }

    private function deleteTask(int $id): void
    {
        $this->deleteJson($this->url."/tasks/$id", $this->rev())->assertOk();
    }

    private function evidence(int $id, ?Target $target = null): void
    {
        DB::table('activities')->insert(['target_assignment_id' => ($target ?? $this->target)->members()->firstOrFail()->id,
            'task_id' => $id, 'title' => 'Bukti', 'activity_date' => '2026-01-05']);
    }

    public function test_label_definition_scope_permissions_and_integrity(): void
    {
        $url = $this->url.'/labels';
        $fields = ['name' => 'Tim', 'color' => '#334455'];
        $id = $this->postJson($url, $this->rev() + $fields)->assertCreated()->json('data.id');
        $task = $this->makeTask(['label_ids' => [$id]]);
        $deleted = $this->makeTask(['label_ids' => [$id]]);
        $this->deleteTask($deleted);
        $foreign = $this->newTarget();
        $this->deleteJson("/api/targets/{$foreign->id}/labels/$id", ['revision' => $foreign->revision])->assertNotFound();
        Sanctum::actingAs($this->member);
        $this->patchJson("$url/$id", $this->rev() + $fields)->assertForbidden();
        $this->deleteJson("$url/$id", $this->rev())->assertForbidden();
        $own = $this->postJson($url, $this->rev() + ['name' => 'B'] + $fields)->assertCreated()->json('data.id');
        $this->patchJson("$url/$own", $this->rev() + $fields)->assertUnprocessable();
        $old = $this->rev();
        $this->patchJson("$url/$own", $old + ['name' => 'C'] + $fields)->assertOk();
        $this->deleteJson("$url/$own", $old)->assertConflict();
        Sanctum::actingAs($this->owner);
        $this->deleteJson("$url/$own", $this->rev())->assertOk();
        Sanctum::actingAs($this->account('operator'));
        $this->deleteJson("$url/$id", $this->rev())->assertForbidden();
        Sanctum::actingAs($this->admin);
        $this->patchJson("$url/$id", $this->rev() + ['color' => '#123456'] + $fields)->assertOk();
        $this->assertDatabaseHas('labels', ['id' => $id, 'created_by' => $this->owner->id, 'color' => '#123456']);
        Sanctum::actingAs($this->account('super_admin'));
        $this->deleteJson("$url/$id", $this->rev())->assertForbidden();
        Sanctum::actingAs($this->admin);
        $this->deleteJson("$url/$id", $this->rev())->assertOk();
        $this->assertDatabaseMissing('task_labels', ['label_id' => $id]);
        $this->assertDatabaseMissing('labels', ['id' => $id]);
        $this->assertDatabaseHas('tasks', ['id' => $task, 'deleted_at' => null]);
        $this->assertSoftDeleted('tasks', ['id' => $deleted]);
        foreach (['label.created', 'label.updated', 'label.deleted'] as $event) {
            $this->assertDatabaseHas('activity_logs', ['event' => $event, 'subject_id' => $id]);
        }
    }

    public function test_admin_and_archived_profiles_cannot_receive_targets_or_tasks(): void
    {
        $legacy = $this->admin->employee()->create([
            'employee_code' => 'LEGACY', 'position' => 'QA', 'join_date' => '2026-01-01',
            'division_id' => $this->owner->employee->division_id,
        ]);
        $this->other->employee->update(['archived_at' => now()]);
        $id = $this->makeTask();
        foreach ([$legacy, $this->other->employee] as $profile) {
            $this->postJson('/api/targets', ['title' => 'QA', 'employee_ids' => [$profile->id]])->assertUnprocessable();
            $this->action($id, 'assign', ['assignee_ids' => [$profile->id]])->assertUnprocessable();
        }
        $this->member->employee->update(['archived_at' => now()]);
        $this->action($id, 'assign', ['assignee_ids' => [$this->member->employee->id]])->assertUnprocessable();
        $this->assertSame(0, Task::findOrFail($id)->assignees()->count());
        Sanctum::actingAs($this->member);
        $this->getJson($this->url.'/tasks/'.$id)->assertForbidden();
    }

    public function test_roles_membership_and_labels(): void
    {
        $foreign = $this->newTarget();
        $label = $this->postJson($this->url.'/labels', $this->rev() + ['name' => 'QA', 'color' => '#334455'])->assertCreated()->json('data.id');
        $this->postJson($this->url.'/labels', $this->rev() + ['name' => 'qa', 'color' => '#334455'])->assertUnprocessable();
        $this->postJson('/api/targets/'.$foreign->id.'/tasks', ['revision' => 1, 'label_ids' => [$label], 'title' => 'Tes'])->assertUnprocessable();
        $this->postJson($this->url.'/tasks', $this->rev() + ['title' => 'Tes', 'status' => 'completed'])->assertUnprocessable();
        $this->postJson($this->url.'/tasks', $this->rev() + ['title' => 'Tes', 'start_date' => '2026-03-01', 'due_date' => '2026-01-01'])->assertUnprocessable();
        $id = $this->makeTask(['label_ids' => [$label]]);
        $this->assertSame('TSK-'.str_pad((string) $id, 4, '0', STR_PAD_LEFT), Task::find($id)->code);
        $url = $this->url."/tasks/$id";
        Sanctum::actingAs($this->member);
        $this->getJson($url)->assertOk()->assertJsonCount(1, 'data.task.labels');
        $this->patchJson($url, $this->rev() + ['title' => 'Gagal'])->assertForbidden();
        $this->action($id, 'move', ['status' => 'in_progress'])->assertForbidden();
        $this->action($id, 'assign', ['assignee_ids' => [$this->member->employee->id]])->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->action($id, 'assign', ['assignee_ids' => [$this->other->employee->id]])->assertUnprocessable();
        $member = $this->member->employee->id;
        $this->action($id, 'assign', ['assignee_ids' => [$member, $member]])->assertUnprocessable();
        $this->action($id, 'assign', ['assignee_ids' => [$member]])->assertOk();
        Sanctum::actingAs($this->member);
        $this->patchJson($url, $this->rev() + ['title' => 'Penerima'])->assertOk();
        $this->action($id, 'assign', ['assignee_ids' => [$member]])->assertOk();
        $this->assertSame(1, DB::table('activity_logs')->where('event', 'task.assign')->where('subject_id', $id)->count());
        $this->action($id, 'move', ['status' => 'in_progress'])->assertOk();
        $this->deleteJson($url, $this->rev())->assertForbidden();
        $own = $this->makeTask();
        Sanctum::actingAs($this->owner);
        $this->patchJson($this->url."/tasks/$own", $this->rev() + ['due_date' => '2026-04-01'])->assertOk()->assertJsonCount(1, 'data.warnings');
        $this->deleteJson($this->url."/tasks/$own", $this->rev())->assertForbidden();
        $this->putJson($this->url, $this->rev() + ['title' => 'QA', 'employee_ids' => [$this->owner->employee->id]])->assertUnprocessable();
        Sanctum::actingAs($this->other);
        $this->getJson($url)->assertNotFound();
        $this->getJson($this->url.'/trash')->assertNotFound();
        Sanctum::actingAs($this->account('operator'));
        $this->getJson($url)->assertForbidden();
        $this->postJson($this->url.'/tasks', $this->rev() + ['title' => 'Tes'])->assertForbidden();
        Sanctum::actingAs($this->admin);
        $this->deleteTask($id);
        Sanctum::actingAs($this->account('super_admin'));
        $this->action($id, 'restore')->assertForbidden();
        $this->postJson($this->url.'/archive', $this->rev())->assertForbidden();
        Sanctum::actingAs($this->admin);
        $this->action($id, 'restore')->assertOk();
        $this->postJson($this->url.'/archive', $this->rev())->assertOk();
        $this->action($id, 'move', ['status' => 'todo'])->assertConflict();
    }

    public function test_progress_and_evidence(): void
    {
        $this->getJson($this->url)->assertJsonPath('data.status', 'todo')->assertJsonPath('data.progress_percent', 0);
        foreach ([[4, 4], [2, 4], [1, 5], [0, 3]] as [$done,$total]) {
            $root = $this->makeTask();
            for ($i = 0; $i < $total; $i++) {
                $child = $this->makeTask(['parent_id' => $root]);
                if ($i < $done) {
                    $this->action($child, 'move', ['status' => 'completed'])->assertOk();
                }
            }
            if ($done === $total) {
                $this->getJson($this->url."/tasks/$root")->assertJsonPath('data.task.status', 'in_progress')
                    ->assertJsonPath('data.task.progress_percent', 100)->assertJsonPath('data.task.missing_activity', true);
                $this->action($root, 'move', ['status' => 'completed'])->assertUnprocessable();
                $this->evidence($child);
                $this->action($child, 'move', ['status' => 'todo'])->assertOk();
                $this->action($child, 'move', ['status' => 'completed'])->assertOk();
                $this->assertSame('completed', Task::find($root)->status);
            }
        }
        $this->getJson($this->url)->assertJsonPath('data.progress_percent', 42.5)->assertJsonPath('data.status', 'in_progress');
        $this->getJson('/api/targets?status=in_progress')->assertJsonPath('data.total', 1);
    }

    public function test_conversion_and_order(): void
    {
        $a = $this->makeTask();
        $b = $this->makeTask();
        $c = $this->makeTask();
        $rev = $this->rev();
        $this->action($c, 'move', ['status' => 'todo', 'before_id' => $b, 'after_id' => $a])->assertOk();
        $this->action($b, 'move', $rev + ['status' => 'todo'])->assertConflict();
        $this->assertSame([$a, $c, $b], $this->target->tasks()->orderBy('position')->pluck('id')->all());
        $this->action($a, 'hierarchy', ['parent_id' => $a])->assertUnprocessable();
        $this->action($b, 'hierarchy', ['parent_id' => $a])->assertOk();
        $this->action($c, 'hierarchy', ['parent_id' => $b])->assertUnprocessable();
        $this->action($a, 'hierarchy', ['parent_id' => $c])->assertUnprocessable();
        $this->action($b, 'move', ['status' => 'completed'])->assertOk();
        $this->action($b, 'hierarchy', ['parent_id' => null])->assertOk();
        $this->assertSame('in_progress', Task::find($b)->status);
        $foreign = $this->newTarget();
        $this->postJson('/api/targets/'.$foreign->id.'/tasks', ['revision' => 1, 'parent_id' => $a, 'title' => 'Tes'])->assertUnprocessable();
        $this->evidence($a, $foreign);
        $this->action($a, 'move', ['status' => 'completed'])->assertUnprocessable();
    }

    public function test_trash_duplication_and_restore_membership(): void
    {
        $label = $this->postJson($this->url.'/labels', $this->rev() + ['name' => 'QA', 'color' => '#123456'])->json('data.id');
        $a = $this->makeTask(['label_ids' => [$label], 'priority' => 'urgent', 'description' => 'ABC']);
        $b = $this->makeTask(['parent_id' => $a]);
        $c = $this->makeTask(['parent_id' => $a, 'assignee_ids' => [$this->member->employee->id]]);
        $this->deleteTask($b);
        $this->evidence($a);
        $this->action($c, 'move', ['status' => 'completed'])->assertJsonPath('data.target.status', 'completed');
        $copy = $this->action($a, 'duplicate')->assertCreated()->assertJsonPath('data.target.status', 'in_progress')->json('data.id');
        $this->getJson($this->url."/tasks/$copy")->assertJsonPath('data.task.children_total', 1)
            ->assertJsonPath('data.task.priority', 'urgent')->assertJsonPath('data.task.status', 'todo')
            ->assertJsonCount(1, 'data.task.labels')->assertJsonCount(0, 'data.task.activities');
        $this->deleteTask($a);
        $this->getJson($this->url.'/trash')->assertJsonPath('data.records.total', 3);
        $this->getJson($this->url."/trash/$a")->assertJsonCount(1, 'data.task.activities');
        $this->action($c, 'restore')->assertUnprocessable();
        $this->putJson($this->url, $this->rev() + ['title' => 'Tim', 'employee_ids' => [$this->owner->employee->id]])->assertOk();
        $this->action($a, 'restore')->assertUnprocessable();
        $this->putJson($this->url, $this->rev() + ['title' => 'Tim', 'employee_ids' => [$this->owner->employee->id, $this->member->employee->id]])->assertOk();
        $this->action($a, 'restore')->assertOk();
        $this->assertSoftDeleted('tasks', ['id' => $b]);
        $this->assertSame('completed', Task::find($c)->status);
        $this->assertSame(1, Task::find($c)->assignees()->count());
    }

    public function test_rebalance_and_loss_of_child_evidence(): void
    {
        $a = $this->makeTask();
        $b = $this->makeTask();
        $c = $this->makeTask();
        Task::whereKey($b)->update(['position' => 1025]);
        $this->action($c, 'move', ['status' => 'todo', 'after_id' => $a, 'before_id' => $b])->assertOk();
        $this->assertSame([$a, $c, $b], $this->target->tasks()->orderBy('position')->pluck('id')->all());
        $this->action($a, 'move', ['status' => 'in_progress', 'after_id' => $b])->assertConflict();
        $child = $this->makeTask(['parent_id' => $a, 'assignee_ids' => [$this->member->employee->id]]);
        $this->putJson($this->url, $this->rev() + ['title' => 'Tim', 'employee_ids' => [$this->owner->employee->id]])->assertUnprocessable();
        $this->evidence($child);
        Sanctum::actingAs($this->member);
        $this->action($child, 'move', ['status' => 'completed'])->assertOk();
        $this->assertSame('completed', Task::find($a)->status);
        Sanctum::actingAs($this->owner);
        $this->deleteTask($child);
        $this->getJson($this->url."/tasks/$a")->assertJsonPath('data.task.missing_activity', true)
            ->assertJsonPath('data.task.status', 'in_progress')->assertJsonPath('data.task.progress_percent', 0);
        $this->action($child, 'restore')->assertOk();
        $this->assertSame('completed', Task::find($a)->status);
        $this->getJson($this->url.'/tasks')->assertJsonPath('data.records.total', 4);
    }

    #[Group('mysql53')]
    public function test_mysql_concurrent_ordering(): void
    {
        if (! getenv('QA53')) {
            $this->markTestSkipped('Memerlukan MySQL privat 5.3A.');
        }
        $id = $this->makeTask();
        $other = $this->makeTask();
        $stale = $this->rev();
        config(['database.connections.competitor' => config('database.connections.mysql')]);
        $peer = DB::connection('competitor');
        $this->assertNotSame(DB::connection()->getPdo(), $peer->getPdo());
        DB::statement('SET SESSION innodb_lock_wait_timeout=1');
        $peer->beginTransaction();
        try {
            $peer->table('targets')->where('id', $this->target->id)->increment('revision');
            $peer->table('tasks')->where('id', $other)->update(['position' => 512]);
            $this->withoutExceptionHandling();
            try {
                $this->action($id, 'move', $stale + ['status' => 'in_progress']);
                $this->fail('Penulis kedua harus menunggu kunci Target.');
            } catch (QueryException $error) {
                $this->assertSame(1205, $error->errorInfo[1]);
            } finally {
                $this->withExceptionHandling();
            }
            $peer->commit();
        } finally {
            if ($peer->transactionLevel()) {
                $peer->rollBack();
            }
            DB::disconnect('competitor');
        }
        $this->action($id, 'move', $stale + ['status' => 'in_progress'])->assertConflict();
        $this->assertSame('todo', Task::find($id)->status);
        $this->assertSame([$other, $id], $this->target->tasks()->orderBy('position')->pluck('id')->all());
    }

    public function test_standalone_reopen_and_audit_rollback(): void
    {
        $id = $this->makeTask();
        $this->action($id, 'move', ['status' => 'completed'])->assertUnprocessable();
        $this->evidence($id);
        $this->action($id,'move',['status' => 'completed'])->assertJsonPath('data.target.progress_percent',100);
        $this->action($id,'move',['status' => 'in_progress'])->assertJsonPath('data.target.progress_percent',0);
        $rev = $this->rev();
        ActivityLog::creating(fn () => throw new \RuntimeException('QA'));
        $this->deleteJson($this->url."/tasks/$id",$rev)->assertStatus(500);
        $this->assertNotNull(Task::find($id));
        $this->assertSame($rev,$this->rev());
    }

    private function interaction(): array
    {
        return ['title'=>'Uji', 'description'=>'Privat', 'type'=>'meeting', 'activity_date'=>'2022-03-01',
            'activity_time'=>'23:55', 'follow_up_date'=>today()->toDateString()];
    }

    public function test_activity_customer_visibility_and_authorship(): void
    {
        Sanctum::actingAs($this->admin);
        $name = bin2hex(random_bytes(5));
        $this->postJson('/api/customer-categories', ['name'=>$name])->assertCreated();
        $this->postJson('/api/customers', ['name'=>$name, 'category_id'=>DB::table('customer_categories')->max('id')])->assertCreated();
        $cid = DB::table('customers')->max('id');
        $this->target->forceFill(['customer_id'=>$cid])->save();
        $timeline = "/api/customers/$cid/activities";
        Sanctum::actingAs($this->owner);
        $this->getJson("/api/customers/$cid")->assertJsonPath('data.can_record_activity', true);
        $this->postJson($timeline, $this->interaction())->assertCreated();
        $id = $this->postJson($this->url.'/activities', $this->rev()+$this->interaction())->assertCreated()->json('data.activity_id');
        $url = "/api/activities/$id";
        $this->getJson($timeline.'?from=2022-03-01&to=2022-03-01&type=meeting&per_page=1&created_by='.$this->owner->id)
            ->assertOk()->assertJsonPath('data.total', 2)->assertJsonCount(1, 'data.data');
        Sanctum::actingAs($this->other);
        $this->getJson("/api/customers/$cid")->assertJsonPath('data.can_record_activity', false);
        $this->getJson($timeline)->assertJsonPath('data.total', 0);
        $this->postJson($timeline, $this->interaction())->assertNotFound();

        $this->getJson($url)->assertNotFound();
        Sanctum::actingAs($this->member);
        $this->patchJson($url, $this->rev()+['title'=>'X'])->assertForbidden();
        $this->deleteJson($url, $this->rev())->assertForbidden();
        Sanctum::actingAs($this->admin);
        $this->patchJson($url, $this->rev()+['outcome'=>'Selesai'])->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->patchJson($url, $this->rev()+['outcome'=>'Selesai'])->assertOk();
        $detail = $this->getJson($url)->assertOk()->assertJsonPath('data.created_by', $this->owner->id)
            ->assertJsonPath('data.updated_by', $this->owner->id)->assertJsonPath('data.customer_id', $cid)
            ->assertJsonPath('data.follow_up_status', 'due_today')->assertJsonPath('data.activity_date','2022-03-01');
        $this->assertNotSame('2022-03-01', substr($detail->json('data.created_at'), 0, 10));
        Sanctum::actingAs($this->account('operator'));
        $this->getJson($timeline)->assertForbidden();
        $this->postJson('/api/activities', $this->interaction())->assertForbidden();
        Sanctum::actingAs($this->account('super_admin'));
        $this->deleteJson($url, $this->rev())->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->deleteJson($url, $this->rev())->assertOk();
        $this->assertSoftDeleted('activities', ['id'=>$id]);
        $this->getJson($url)->assertNotFound();
    }

    public function test_task_metadata_visibility_and_counts(): void
    {
        \Illuminate\Support\Facades\Storage::fake('local');
        $image = fn () => \Illuminate\Http\UploadedFile::fake()->image('bukti.png');
        $id = $this->makeTask();
        $path = $this->url."/tasks/$id";
        $this->getJson($path)->assertOk()->assertJsonPath('data.task.activities_count', 0)
            ->assertJsonPath('data.task.attachments_count', 0);
        $child = $this->makeTask(['parent_id'=>$id]);
        $this->deleteTask($this->makeTask(['parent_id'=>$id]));
        $this->action($child, 'move', ['status'=>'completed'])->assertOk();
        $this->evidence($child);
        $this->evidence($id, $this->newTarget());
        $create = fn () => $this->postJson("$path/activities", $this->rev()+$this->interaction()+
            ['attachments'=>[$image(),$image()]])->assertCreated()->json('data.activity_id');
        $first = $create();
        $second = $create();
        $this->getJson($path)->assertJsonPath('data.task.activities_count', 2)
            ->assertJsonPath('data.task.attachments_count', 4)
            ->assertJsonPath('data.task.children_total', 1)->assertJsonPath('data.task.children_completed', 1);
        $this->getJson($this->url."/tasks/$child")->assertJsonPath('data.task.activities_count', 1)
            ->assertJsonPath('data.task.attachments_count', 0);
        $file = $this->getJson("/api/activities/$first")->json('data.attachments.0.id');
        $this->patchJson("/api/activities/$first", $this->rev()+['remove_attachment_ids'=>[$file]])->assertOk();
        $this->deleteJson("/api/activities/$second", $this->rev())->assertOk();
        $this->getJson($this->url.'/tasks')->assertJsonPath('data.records.data.0.activities_count', 1)
            ->assertJsonPath('data.records.data.0.attachments_count', 1);
        Sanctum::actingAs($this->other);
        $this->getJson($path)->assertNotFound();
        Sanctum::actingAs($this->account('operator'));
        $this->getJson($this->url.'/tasks')->assertForbidden();
    }

    public function test_task_metadata_query_count(): void
    {
        $measure = function (int $size) {
            DB::flushQueryLog();
            DB::enableQueryLog();
            try {
                $this->getJson($this->url.'/tasks')->assertOk()->assertJsonCount($size, 'data.records.data');
                return count(DB::getQueryLog());
            } finally {
                DB::disableQueryLog();
            }
        };
        $this->evidence($this->makeTask());
        $measure(1);
        $small = $measure(1);
        for ($i = 1; $i < 20; $i++) {
            $this->evidence($this->makeTask());
        }
        $large = $measure(20);
        fwrite(STDERR, "Task list SQL (1 / 20): $small / $large\n");
        $this->assertSame($small, $large);
    }

    public function test_board_atomic_position_and_noop(): void
    {
        $a = $this->makeTask();
        $b = $this->makeTask();
        $this->action($a, 'move', ['status'=>'todo', 'after_id'=>$b])->assertOk();
        $this->assertDatabaseMissing('activity_logs', ['event'=>'task.move', 'subject_id'=>$a]);
        $this->action($a, 'move', ['status'=>'todo', 'before_id'=>$b])->assertOk();
        $left = Task::findOrFail($a)->position;
        $this->action($a, 'move', ['status'=>'todo', 'before_id'=>$b])->assertOk();
        $this->assertEquals($left, Task::findOrFail($a)->position);
        $this->assertDatabaseMissing('activity_logs', ['event'=>'task.move', 'subject_id'=>$a]);
        $path = $this->url."/tasks/$a/activities";
        $this->postJson($path, $this->rev()+$this->interaction()+['complete_task'=>true,'before_id'=>$b])->assertConflict();
        $this->getJson($path)->assertJsonPath('data.total', 0);
        $this->postJson($this->url."/tasks/$b/activities", $this->rev()+$this->interaction()+['complete_task'=>true])->assertCreated();
        $this->postJson($path, $this->rev()+$this->interaction()+['complete_task'=>'1','before_id'=>(string)$b])->assertCreated();
        $this->assertSame([$a,$b], $this->target->tasks()->where('status','completed')->orderBy('position')->pluck('id')->all());
    }

    public function test_activity_completion_and_evidence_loss(): void
    {
        $id = $this->makeTask();
        $path = $this->url."/tasks/$id/activities";
        $foreign = $this->newTarget();
        $this->evidence($id, $foreign);
        $this->getJson("/api/targets/{$foreign->id}/tasks/$id/activities")->assertJsonPath('data.total', 0);
        $this->postJson("/api/targets/{$foreign->id}/tasks/$id/activities", ['revision'=>$foreign->revision]+$this->interaction())->assertNotFound();
        $this->postJson($this->url.'/activities', $this->rev()+$this->interaction())->assertCreated();
        $this->action($id, 'move', ['status'=>'completed'])->assertUnprocessable();
        Sanctum::actingAs($this->member);
        $this->postJson($path, $this->rev()+$this->interaction()+['complete_task'=>true])->assertForbidden();
        $this->getJson($path)->assertJsonPath('data.total', 0);
        Sanctum::actingAs($this->admin);
        $old = $this->rev();
        $aid = $this->postJson($path, $old+$this->interaction()+['complete_task'=>true])
            ->assertCreated()->assertJsonPath('data.target.progress_percent', 100)->json('data.activity_id');
        $this->getJson($path)->assertJsonPath('data.total', 1);
        $this->getJson($this->url."/tasks/$id")->assertJsonCount(1, 'data.task.activities');
        $this->deleteJson("/api/activities/$aid", $old)->assertConflict();
        $this->deleteJson("/api/activities/$aid", $this->rev())->assertOk()->assertJsonPath('data.target.progress_percent', 0);
        $this->assertSame('in_progress', Task::findOrFail($id)->status);
        $child = $this->makeTask(['parent_id'=>$id]);
        $this->action($child,'move',['status'=>'completed'])->assertOk();
        $evidence = $this->postJson($this->url."/tasks/$child/activities", $this->rev()+$this->interaction())
            ->assertCreated()->assertJsonPath('data.target.status','completed')->json('data.activity_id');
        $this->deleteJson("/api/activities/$evidence", $this->rev())->assertJsonPath('data.target.status','in_progress')
            ->assertJsonPath('data.target.progress_percent', 100);
    }

    public function test_activity_private_files_and_rollback(): void
    {
        $disk = \Illuminate\Support\Facades\Storage::fake('local');
        $image = fn () => \Illuminate\Http\UploadedFile::fake()->image('bukti.png');
        $path = $this->url.'/activities';
        $this->postJson($path, $this->rev()+$this->interaction()+['attachments'=>[
            \Illuminate\Http\UploadedFile::fake()->createWithContent('bukti.pdf','%PDF-1.4 invalid')]])->assertUnprocessable();
        $id = $this->postJson($path, $this->rev()+$this->interaction()+['attachments'=>[$image(),$image(),$image(),$image(),$image()]])
            ->assertCreated()->json('data.activity_id');
        $url = "/api/activities/$id";
        $file = $this->getJson($url)->assertJsonMissingPath('data.attachments.0.path')->json('data.attachments.0.id');
        $download = "$url/attachments/$file";
        $this->get($download.'?preview=1')->assertOk()->assertHeader('Content-Type','image/png');
        $this->patchJson($url, $this->rev()+['attachments'=>[$image()]])->assertUnprocessable();
        Sanctum::actingAs($this->other);
        $this->getJson($download)->assertNotFound();
        Sanctum::actingAs($this->account('operator'));
        $this->getJson($download)->assertForbidden();
        $this->getJson('/api/audit-trail?action=activity.created')->assertOk()
            ->assertJsonPath('data.items.0.summary', 'Aktivitas dibuat · 5 lampiran ditambahkan')
            ->assertDontSee('bukti.png')->assertJsonMissingPath('data.items.0.properties');
        Sanctum::actingAs($this->owner);
        $this->patchJson($url, $this->rev()+['remove_attachment_ids'=>[$file], 'attachments'=>[$image()]])->assertOk();
        $this->getJson($download)->assertNotFound();
        $this->deleteJson($url, $this->rev())->assertOk();
        $this->assertCount(5, $disk->allFiles());
        $rev = $this->rev();
        ActivityLog::creating(fn () => throw new \RuntimeException('QA'));
        $this->postJson($path, $rev+$this->interaction()+['attachments'=>[$image()]])->assertStatus(500);
        $this->assertSame($rev, $this->rev());
        $this->assertCount(5, $disk->allFiles());
    }

    #[Group('mysql')]
    public function test_activity_mysql_competing_mutation(): void
    {
        if (!getenv('QA53')) {
            $this->markTestSkipped('Memerlukan MySQL terisolasi.');
        }
        $id = $this->makeTask();
        $path = $this->url."/tasks/$id/activities";
        $input = $this->rev()+$this->interaction()+['complete_task'=>true];
        config(['database.connections.competitor'=>config('database.connections.mysql')]);
        $peer = DB::connection('competitor');
        $this->assertNotSame(DB::connection()->getPdo(), $peer->getPdo());
        DB::statement('SET SESSION innodb_lock_wait_timeout=1');
        $peer->beginTransaction();
        try {
            $peer->table('targets')->where('id', $this->target->id)->increment('revision');
            $this->withoutExceptionHandling();
            try {
                $this->postJson($path, $input);
                $this->fail('Kunci Target tidak dipatuhi.');
            } catch (QueryException $error) {
                $this->assertSame(1205, $error->errorInfo[1]);
            }
            $peer->commit();
        } finally {
            $this->withExceptionHandling();
            DB::disconnect('competitor');
        }
        $this->postJson($path, $input)->assertConflict();
        $this->assertDatabaseMissing('activities', ['task_id'=>$id]);
        $this->assertSame('todo', Task::findOrFail($id)->status);
    }

    public function test_activity_follow_up_filters_files_and_validation(): void
    {
        $disk = \Illuminate\Support\Facades\Storage::fake('local');
        $path = $this->url.'/activities';
        $base = $this->interaction();
        $this->postJson($path, ['created_by'=>$this->other->id]+$base+$this->rev())->assertUnprocessable();
        $this->postJson($path, ['customer_id'=>123]+$base+$this->rev())->assertUnprocessable();
        $this->postJson($path, ['complete_task'=>true]+$base+$this->rev())->assertUnprocessable();
        $this->postJson($path, ['type'=>'unknown']+$base+$this->rev())->assertUnprocessable();
        $this->postJson($path, ['description'=>'']+$base+$this->rev())->assertUnprocessable();
        $this->postJson($path, $base+$this->rev()+['attachments'=>[
            \Illuminate\Http\UploadedFile::fake()->image('besar.jpg')->size(5121)]])->assertUnprocessable();
        $pdf = "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n";
        $offset = strlen($pdf);
        $pdf .= "xref\n0 1\n0000000000 65535 f \ntrailer\n<< /Size 1 >>\nstartxref\n$offset\n%%EOF";
        $uploads = [\Illuminate\Http\UploadedFile::fake()->image('foto.webp'),
            \Illuminate\Http\UploadedFile::fake()->image('foto.jpg'),
            \Illuminate\Http\UploadedFile::fake()->createWithContent('doc.pdf', $pdf)];
        $id = $this->postJson($path, ['follow_up_date'=>today()->subDay()->toDateString(),
            'attachments'=>$uploads]+$base+$this->rev())->assertCreated()->json('data.activity_id');
        $url = "/api/activities/$id";
        $file = $this->getJson($url)->assertJsonPath('data.follow_up_status','overdue')
            ->assertJsonCount(3,'data.attachments')->json('data.attachments.0.id');
        $this->get("$url/attachments/$file")->assertOk()->assertDownload();
        $this->patchJson($url, ['follow_up_date'=>today()->addDay()->toDateString()]+$this->rev())->assertOk();
        $this->getJson($url)->assertJsonPath('data.follow_up_status','upcoming');
        $this->getJson($path.'?type=phone')->assertJsonPath('data.total',0);
        $other = $this->postJson($path, $base+$this->rev())->assertCreated()->json('data.activity_id');
        $this->getJson("/api/activities/$other/attachments/$file")->assertNotFound();
        $this->patchJson("/api/activities/$other", ['remove_attachment_ids'=>[$file]]+$this->rev())->assertUnprocessable();
        $this->assertCount(3, $disk->allFiles());
    }
}
