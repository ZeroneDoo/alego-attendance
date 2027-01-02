<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Division;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Process\Process;
use Tests\IdentityTestCase;

class AccountTest extends IdentityTestCase
{
    private function account(string $role, bool $active = true): User
    {
        return User::create(['name' => 'QA', 'email' => bin2hex(random_bytes(8)).'@example.test', 'password' => bin2hex(random_bytes(16)), 'role' => $role, 'is_active' => $active]);
    }

    private function fields(string $role = 'employee'): array
    {
        return ['name' => 'QA', 'role' => $role, 'email' => bin2hex(random_bytes(10)).'@example.test',
            'division_id' => Division::create(['name' => uniqid()])->id, 'position' => 'QA', 'join_date' => '2026-01-01', 'is_active' => '1'];
    }

    public function test_minimal_admin_and_audit_access(): void
    {
        $sa=$this->account('super_admin');
        $this->withToken($sa->createToken('test')->plainTextToken);
        $data=['name'=>'Minimal','email'=>uniqid().'@example.test','role'=>'admin'];
        $this->postJson('/api/employees',$data)->assertCreated();
        $this->assertNull(User::whereEmail($data['email'])->sole()->employee);
        $this->postJson('/api/employees', ['role'=>'employee']+$data)->assertUnprocessable();
        $path='/api/audit-trail';
        foreach (['admin','employee','super_admin'] as $role) {
            auth()->forgetGuards();
            $actor = $role === 'super_admin' ? $sa : $this->account($role);
            $this->withToken($actor->createToken('test')->plainTextToken)->getJson($path)->assertForbidden();
        }
        auth()->forgetGuards();
        $op=$this->account('operator');
        $this->withToken($op->createToken('test')->plainTextToken);
        foreach (['auth.login','private.raw'] as $event) {
            \App\Models\ActivityLog::create(['subject_type'=>User::class,'subject_id'=>$op->id,'event'=>$event,
                'created_at'=>'2020-01-01 19:00:00','properties'=>['token'=>'DO_NOT_RETURN'],'user_agent'=>'DO_NOT_RETURN']);
        }
        $this->getJson($path.'?module=Autentikasi&search=Login')->assertOk()->assertJsonPath('data.items.0.actor', null)->assertJsonPath('data.items.0.role', null)
            ->assertJsonMissingPath('data.items.0.properties')->assertDontSee('DO_NOT_RETURN');
        $this->getJson($path)->assertDontSee('private.raw')->assertDontSee('DO_NOT_RETURN');
        if (!$this->mysql) $this->getJson($path.'?date=2020-01-02')->assertJsonPath('data.items.0.time','02/01/2020 02:00:00');
        $this->getJson($path.'?module=unknown')->assertUnprocessable();
        $this->deleteJson($path)->assertStatus(405);
        $this->postJson($path)->assertStatus(405);
    }

    public function test_integrated_accounts_and_revocation(): void
    {
        $sa = $this->account('super_admin');
        auth()->forgetGuards();
        $this->withToken($sa->createToken('test')->plainTextToken);
        $adminFields = $this->fields('admin');
        $adminKey = $this->postJson('/api/employees', $adminFields)->assertCreated()
            ->assertJsonMissingPath('data.id')->assertJsonMissingPath('data.user.password')->json('data.user_id');
        $admin = User::findOrFail($adminKey);
        $this->assertNull($admin->employee);
        $adminId = $admin->employee()->create(['employee_code' => 'LEG'.$adminKey])->id;
        $this->getJson('/api/employees/'.$adminId)->assertNotFound();
        $this->postJson('/api/employees/'.$adminId.'/archive')->assertNotFound();
        $this->getJson('/api/employees?role=admin')->assertJsonPath('data.total', 0);
        $employee = $this->fields();
        $data = $this->postJson('/api/employees', $employee)->assertCreated()->assertJsonMissingPath('data.user.password')->json('data');
        $this->assertStringStartsWith('EMP', $data['employee_code']);
        $owner = User::findOrFail($data['user_id']);
        $this->assertTrue($owner->profileReady());
        $this->patchJson('/api/employees/'.$data['id'], ['role' => 'admin'] + $employee)->assertUnprocessable();
        $this->assertSame('employee', $owner->fresh()->role);
        $this->assertNull($owner->password);
        $this->postJson('/api/employees', $employee)->assertConflict();
        $orphan = $this->account('employee');
        $this->postJson('/api/employees', ['email' => strtoupper($orphan->email)] + $employee)->assertConflict();
        $this->assertNull($orphan->fresh()->employee);
        $owner->update(['google_subject' => bin2hex(random_bytes(10)), 'email_verified_at' => now(), 'google_linked_at' => now()]);
        $owner->createToken('test');
        $path = '/api/employees/'.$data['id'];
        $employee['email'] = bin2hex(random_bytes(10)).'@example.test';
        $this->putJson($path, $employee)->assertOk();
        $this->assertNull($owner->fresh()->google_subject);
        $this->assertNull($owner->fresh()->email_verified_at);
        $this->assertNull($owner->fresh()->google_linked_at);
        $this->assertSame(0, $owner->tokens()->count());
        $this->assertDatabaseHas('activity_logs', ['subject_id' => $owner->id, 'event' => 'account.identity']);
        $this->patchJson($path, ['email' => $sa->email] + $employee)->assertConflict();
        foreach (['operator', 'super_admin'] as $role) {
            $this->postJson('/api/employees', $this->fields($role))->assertUnprocessable();
            $this->patchJson($path, ['role' => $role] + $employee)->assertUnprocessable();
        }
        $privileged = $sa->employee()->create(['employee_code' => 'LEG'.$sa->id, 'join_date' => '2020-01-01']);
        $this->postJson('/api/employees/'.$privileged->id.'/archive')->assertNotFound();
        auth()->forgetGuards();
        $this->withToken(User::whereEmail($adminFields['email'])->firstOrFail()->createToken('test')->plainTextToken);
        $this->postJson('/api/employees', $this->fields())->assertCreated();
        foreach (['operator', 'super_admin', 'admin'] as $role) {
            $this->postJson('/api/employees', $this->fields($role))->assertUnprocessable();
            $this->patchJson($path, ['role' => $role] + $employee)->assertUnprocessable();
        }
        foreach ([$adminId, $privileged->id] as $id) {
            $this->getJson('/api/employees/'.$id)->assertNotFound();
            $this->patchJson('/api/employees/'.$id, ['is_active' => false] + $employee)->assertNotFound();
            foreach (['archive', 'restore'] as $action) {
                $this->postJson("/api/employees/$id/$action")->assertNotFound();
            }
        }
        $this->getJson('/api/employees?role=admin')->assertJsonPath('data.total', 0);
        $owner->createToken('device-a');
        $owner->createToken('device-b');
        $this->patchJson($path, ['is_active' => false] + $employee)->assertOk();
        $this->assertSame(0, $owner->tokens()->count());
        $this->postJson($path.'/archive')->assertOk();
        $this->postJson($path.'/restore')->assertOk();
        $this->assertFalse($owner->fresh()->is_active);
        $this->assertSame($data['id'], $owner->fresh()->employee->id);
        foreach (User::ROLES as $role) {
            auth()->forgetGuards();
            $actor = $role === 'super_admin' ? $sa : $this->account($role);
            $this->withToken($actor->createToken('test')->plainTextToken);
            $this->getJson('/api/accounts')->assertNotFound();
            $this->postJson('/api/accounts', $employee)->assertNotFound();
            $this->postJson('/api/accounts/1/role', ['role' => 'super_admin'])->assertNotFound();
            $this->getJson('/api/employees/eligible-accounts')->assertNotFound();
            if (in_array($role, ['operator', 'employee'])) {
                $this->getJson('/api/employees')->assertForbidden();
                $this->postJson('/api/employees', $employee)->assertForbidden();
                $this->patchJson($path, $employee)->assertForbidden();
            }
        }
    }

    public function test_integrated_atomic_creation(): void
    {
        auth()->forgetGuards();
        $this->withToken($this->account('admin')->createToken('test')->plainTextToken);
        $fields = $this->fields();
        foreach (['password', 'user_id', 'google_subject', 'employee_code'] as $key) {
            $this->postJson('/api/employees', $fields + [$key => 'blocked'])->assertUnprocessable();
        }
        foreach (['name', 'email', 'division_id', 'position', 'join_date', 'role'] as $key) {
            $this->postJson('/api/employees', array_diff_key($fields, [$key => true]))->assertUnprocessable();
        }
        $count = DB::table('employees')->count();
        DB::connection()->beforeExecuting(function ($sql, $bindings) {
            if (str_contains($sql, 'activity_logs') && in_array('employee.created', $bindings, true)) {
                throw new \RuntimeException('audit failure');
            }
        });
        $this->postJson('/api/employees', $fields)->assertStatus(500);
        $this->assertDatabaseMissing('users', ['email' => $fields['email']]);
        $this->assertSame($count, DB::table('employees')->count());
    }

    public function test_audit_snapshot_survives_identity_archive_and_account_removal(): void
    {
        $actor = $this->account('employee');
        $actor->update(['name' => 'Nama Awal', 'password' => $pass = bin2hex(random_bytes(16))]);
        $profile = $actor->employee()->create(['employee_code' => 'QA'.$actor->id]);
        $this->withHeaders(['User-Agent' => 'Chrome/120 Mobile PRIVATE', 'X-Request-ID' => 'PRIVATE'])
            ->postJson('/api/auth/login', ['email' => $actor->email, 'password' => $pass])->assertOk();
        $entry = ActivityLog::whereEvent('auth.login')->whereSubjectId($actor->id)->sole();
        $this->assertSame('Chrome/mobile', $entry->user_agent);
        $this->assertTrue(\Illuminate\Support\Str::isUuid($entry->request_id));
        $this->assertFalse($entry->update(['actor_name' => 'Overwritten']));
        $this->assertFalse($entry->delete());
        $actor->update(['name' => 'Nama Sekarang', 'role' => 'admin', 'is_active' => false]);
        $profile->update(['archived_at' => now()]);
        $operator = $this->account('operator');
        $this->withToken($operator->createToken('test')->plainTextToken);
        $path = '/api/audit-trail?action=auth.login&search=';
        $this->getJson($path.'Sekarang')->assertOk()->assertJsonPath('data.total', 0);
        $read = fn () => $this->getJson($path.'Awal')->assertOk()->assertDontSee('PRIVATE')
            ->assertJsonPath('data.items.0.actor', 'Nama Awal')
            ->assertJsonPath('data.items.0.actor_id', $actor->id)
            ->assertJsonPath('data.items.0.role', 'employee')
            ->assertJsonPath('data.items.0.request_id', $entry->request_id)
            ->assertJsonPath('data.items.0.outcome', 'success')->json('data.items.0');
        $before = $read();

        // A profile now protects its account. Exercise SET NULL on an account without one.
        $removed = $this->account('admin');
        $log = app(ActivityLogService::class)->record('auth.login', $removed);
        $removed->delete();
        $this->assertNull($log->fresh()->user_id);
        $this->getJson('/api/audit-trail?action=auth.login')->assertOk()
            ->assertJsonPath('data.items.0.actor_id', $removed->id)
            ->assertJsonPath('data.items.0.role', 'admin');
        $this->assertSame($before, $read());
    }

    public function test_audit_storage_restricts_changes_and_failed_login_has_no_actor(): void
    {
        $operator = $this->account('operator');
        $this->actingAs($operator);
        $audit = app(ActivityLogService::class);
        $private = array_fill_keys(['password','cookie','token','secret','coordinates','photo','document','medical'], 'PRIVATE');
        $entry = $audit->recordUpdated('account.update', $operator,
            ['role'=>'employee', 'is_active'=>true] + $private, ['role'=>'admin', 'is_active'=>false] + $private);
        $failed = $audit->record('auth.failed', null, ['actor_id'=>$operator->id, 'provider'=>'PRIVATE'] + $private);
        $this->assertSame($entry->request_id, $failed->request_id);
        $this->assertNull($failed->actor_id);
        $this->assertNull($failed->actor_name);
        $this->assertSame('failure', $failed->outcome);
        $this->assertSame([], $failed->properties);
        $this->assertSame(['role'=>'employee','is_active'=>true], $entry->properties['changes']['old']);
        $this->assertStringNotContainsString('PRIVATE', $entry->fresh()->toJson());
        $this->withToken($operator->createToken('test')->plainTextToken)
            ->getJson('/api/audit-trail?action=account.update')->assertOk()->assertDontSee('PRIVATE')
            ->assertJsonCount(2, 'data.items.0.changes')->assertJsonMissingPath('data.items.0.user_agent');
    }

    public function test_legacy_audit_migration_does_not_infer_actor_from_account_or_subject(): void
    {
        if ($this->mysql) {
            $this->markTestSkipped('Rehearsal uses an empty in-memory database.');
        }
        $migration = require database_path('migrations/2026_12_29_000001_snapshot_audit_actor.php');
        $migration->down();
        $user = $this->account('operator');
        foreach ([null, $user->id] as $id) {
            ActivityLog::create(['event'=>'auth.login', 'user_id'=>$id, 'subject_type'=>User::class,
                'subject_id'=>$user->id, 'properties'=>['token'=>'PRIVATE']]);
        }
        $before = DB::table('activity_logs')->orderBy('id')->pluck('user_id', 'id')->all();
        $migration->up();
        $this->assertSame($before, DB::table('activity_logs')->orderBy('id')->pluck('user_id', 'id')->all());
        $this->withToken($user->createToken('test')->plainTextToken)
            ->getJson('/api/audit-trail')->assertOk()->assertDontSee('PRIVATE')
            ->assertJsonCount(2, 'data.items')->assertJsonPath('data.items.0.actor', null)
            ->assertJsonPath('data.items.1.actor', null)->assertJsonPath('data.items.0.outcome', null);
    }

    public function test_operator_audit_pagination_filters_and_private_properties(): void
    {
        $operator = $this->account('operator');
        $this->withToken($operator->createToken('test')->plainTextToken);
        $events = ['customer.created', 'customer_category.updated', 'target.created', 'target_category.archived',
            'task.create', 'task.assign', 'task.duplicate', 'task.delete', 'task.restore', 'label.updated',
            'activity.created', 'leave.created', 'leave.updated', 'leave.cancelled', 'account.update', 'task.move'];
        foreach ($events as $event) {
            \App\Models\ActivityLog::create(['user_id'=>$operator->id, 'subject_id'=>'13', 'event'=>$event,
                'properties'=>['token'=>'PRIVATE', 'attachment'=>'PRIVATE', 'email'=>'PRIVATE', 'gps'=>'PRIVATE',
                    'changes'=>['old'=>['role'=>'PRIVATE', 'status'=>'todo'], 'new'=>['role'=>'admin', 'status'=>'completed']]],
                'created_at'=>'2025-01-01 00:00:00']);
        }
        $path = '/api/audit-trail';
        $ids = [];
        foreach ([1, 2] as $page) {
            $items = $this->getJson($path.'?page='.$page)->assertOk()->assertDontSee('PRIVATE')
                ->assertJsonPath('data.total', 16)->json('data.items');
            $ids = array_merge($ids, array_column($items, 'id'));
        }
        $this->assertCount(16, array_unique($ids));
        $this->getJson($path.'?action=task.move&module=Tugas')->assertOk()->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.items.0.subject_id', '13')->assertJsonPath('data.items.0.changes.0.after', 'Selesai');
        $this->getJson($path.'?action=private.raw')->assertUnprocessable();
    }

    public function test_device_revocation_is_owner_scoped_and_idempotent(): void
    {
        DB::beginTransaction();
        $this->beforeApplicationDestroyed(fn () => DB::rollBack());
        $owner = $this->account('operator');
        $other = $this->account('super_admin');
        $sessions = app(\App\Services\ApplicationSessions::class);
        $issue = fn ($user) => DB::transaction(fn () => $sessions->issue($user, 'credentials'))['sid'];
        $first = $issue($owner);
        $second = $issue($owner);
        $third = $issue($owner);
        $foreign = $issue($other);
        $bearer = $sessions->resolve($second)['token'];
        $ids = $owner->tokens()->orderBy('id')->pluck('id')->map(fn ($id) => (string) $id);
        $url = '/api/auth/sessions';
        $this->withToken($sessions->resolve($first)['token'])->getJson($url)->assertOk()
            ->assertJsonCount(3, 'data')->assertDontSee('token')->assertDontSee('session_hash');
        $this->postJson($url, ['target' => $ids[0]])->assertUnprocessable();
        $this->postJson($url, ['target' => (string) $other->tokens()->sole()->id])->assertJsonCount(3, 'data');
        foreach ([$ids[1], $ids[1]] as $target) {
            $this->postJson($url, compact('target'))->assertOk()->assertJsonCount(2, 'data');
        }
        $this->assertSame(1, ActivityLog::where('event', 'auth.revoked')->where('actor_id', $owner->id)->count());
        $this->assertNotEmpty($sessions->resolve($third)['token']);
        $this->postJson($url, ['target' => 'others'])->assertJsonCount(1, 'data')->assertJsonPath('data.0.current', true);
        $this->postJson($url, ['target' => 'others'])->assertOk();
        $this->assertSame(2, ActivityLog::where('event', 'auth.revoked')->where('actor_id', $owner->id)->count());
        $this->assertNotEmpty($sessions->resolve($first)['token']);
        $this->assertNotEmpty($sessions->resolve($foreign)['token']);
        auth()->forgetGuards();
        $this->withToken($bearer)->getJson('/api/auth/me')->assertUnauthorized();
        $this->postJson($url, ['target' => 'others'])->assertUnauthorized();
        $this->expectException(\Symfony\Component\HttpKernel\Exception\HttpException::class);
        $sessions->resolve($second);
    }

    public function test_one_audit_row_per_session_even_with_stale_logout(): void
    {
        $user = $this->account('operator');
        $user->update(['password' => $password = bin2hex(random_bytes(16))]);
        $credentials = ['email' => $user->email, 'password' => $password];
        $first = $this->loginToken($credentials);
        $this->assertSame(1, DB::table('activity_logs')->where('event', 'auth.login')->count());
        $second = $this->loginToken($credentials);
        $stale = $user->tokens()->oldest('id')->firstOrFail();
        auth()->forgetGuards();
        $this->withToken($first)->postJson('/api/auth/logout')->assertOk();
        app(\App\Services\ApplicationSessions::class)->logout($user->withAccessToken($stale));
        $this->assertSame(1, DB::table('activity_logs')->where('event', 'auth.logout')->count());
        auth()->forgetGuards();
        $this->withToken($second)->getJson('/api/audit-trail?module=Autentikasi')->assertOk()
            ->assertJsonCount(3, 'data.items')->assertJsonPath('data.total', 3);
        $this->postJson('/api/auth/logout')->assertOk();
        foreach (['auth.login', 'auth.logout'] as $event) {
            $this->assertSame(2, DB::table('activity_logs')->where('event', $event)->count());
        }
    }

    public function test_login_and_profile_status(): void
    {
        foreach (User::ROLES as $role) {
            $user = $this->account($role);
            $user->update(['password' => $pass = bin2hex(random_bytes(16))]);
            $token = $this->loginToken(['email' => $user->email, 'password' => $pass]);
            auth()->forgetGuards();
            $this->withToken($token)->getJson('/api/auth/me')->assertJsonPath('data.profile_ready', $role !== 'employee');
            $this->postJson('/api/auth/logout')->assertOk();
            auth()->forgetGuards();
            $this->getJson('/api/auth/me')->assertUnauthorized();
        }
    }

    public function test_legacy_admin_profile_is_preserved_but_not_exposed_as_operational(): void
    {
        $admin = $this->account('admin');
        $profile = $admin->employee()->create(['employee_code' => 'LEG'.$admin->id]);
        $this->withToken($admin->createToken('test')->plainTextToken)
            ->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.profile_ready', true)
            ->assertJsonPath('data.employee', null);
        $this->assertSame($profile->id, $admin->fresh()->employee->id);
        $profile->update(['archived_at' => now()]);
        $this->assertFalse($admin->fresh()->profileReady());
        $this->getJson('/api/employees')->assertForbidden();
    }

    public function test_super_admin_cannot_be_duplicated_demoted_disabled_or_deleted(): void
    {
        $admin = $this->account('super_admin');
        $other = $this->account('admin');
        $this->withToken($admin->createToken('test')->plainTextToken)
            ->postJson('/api/accounts/'.$admin->id.'/deactivate')->assertNotFound();
        foreach ([
            fn () => $this->account('super_admin'),
            fn () => User::whereKey($other->id)->update(['role' => 'super_admin']),
            fn () => User::whereKey($admin->id)->update(['role' => 'admin']),
            fn () => User::whereKey($admin->id)->update(['is_active' => false]),
            fn () => User::whereKey($admin->id)->delete(),
        ] as $attempt) {
            try {
                $attempt();
                $this->fail('Expected Super Admin protection');
            } catch (\Illuminate\Database\QueryException $e) {
                $this->assertTrue($e instanceof \Illuminate\Database\UniqueConstraintViolationException
                    || str_contains($e->getMessage(), 'Protected Super Admin'));
            }
        }
        $this->assertSame($admin->id, User::whereRole('super_admin')->sole()->id);
        $this->assertTrue($admin->fresh()->is_active);
    }

    public function test_deactivation_revokes_both_devices_and_preserves_history(): void
    {
        $actor = $this->account('admin');
        $fields = $this->fields();
        $profile = $this->withToken($actor->createToken('test')->plainTextToken)
            ->postJson('/api/employees', $fields)->assertCreated()->json('data');
        $user = User::findOrFail($profile['user_id']);
        $user->update(['password' => $password = bin2hex(random_bytes(16))]);
        $credentials = ['email' => $user->email, 'password' => $password];
        $devices = [];
        for ($i = 0; $i < 2; $i++) {
            $sid = $this->postJson('/api/auth/login', $credentials)->assertOk()->json('data.sid');
            $devices[$sid] = $this->postJson('/api/internal/auth/session', compact('sid'))->assertOk()->json('data.token');
        }
        $this->assertSame(2, $user->tokens()->count());
        $this->patchJson('/api/employees/'.$profile['id'], ['is_active' => false] + $fields)->assertOk();
        $this->assertFalse($user->fresh()->is_active);
        $this->assertSame(0, $user->tokens()->count());
        $this->assertSame($profile['id'], $user->fresh()->employee->id);
        $this->assertDatabaseHas('activity_logs', ['subject_id' => $user->id, 'event' => 'auth.revoked']);
        foreach ($devices as $sid => $token) {
            auth()->forgetGuards();
            $this->postJson('/api/internal/auth/session', compact('sid'))->assertUnauthorized();
            $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
        }
        auth()->forgetGuards();
        $this->postJson('/api/auth/login', $credentials)->assertUnauthorized();
        $this->withToken($user->createToken('test')->plainTextToken)->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_migration_holds_ambiguous_legacy_accounts_without_rewriting_them(): void
    {
        if ($this->mysql) {
            $this->markTestSkipped('Legacy schema rehearsal requires an isolated in-memory database.');
        }
        $migration = require database_path('migrations/2026_12_28_000001_protect_super_admin.php');
        $migration->down();
        $this->account('admin');
        foreach ([0, 2] as $count) {
            if ($count) {
                $this->account('super_admin');
                $this->account('super_admin');
            }
            $before = User::orderBy('id')->pluck('role', 'id')->all();
            try {
                $migration->up();
                $this->fail('An ambiguous installation must require review');
            } catch (\RuntimeException $error) {
                $this->assertStringContainsString('Review existing Super Admin', $error->getMessage());
            }
            $this->assertSame($before, User::orderBy('id')->pluck('role', 'id')->all());
        }
    }

    public function test_recovery(): void
    {
        if ($this->mysql) {
            $this->markTestSkipped('Legacy schema rehearsal requires an isolated in-memory database.');
        }
        $migration = require database_path('migrations/2026_12_28_000001_protect_super_admin.php');
        $migration->down();
        $legacy = $this->account('super_admin', false);
        $migration->up();
        foreach (['employee', 'super_admin'] as $role) {
            $user = $role === 'super_admin' ? $legacy : $this->account($role, false);
            $this->artisan('alego:recover-super-admin', ['id' => $user->id])->expectsQuestion('Email Super Admin', $user->email)
                ->expectsConfirmation("Aktifkan kembali Super Admin #$user->id dan cabut sesi lama?", 'yes')->assertExitCode($role === 'employee' ? 1 : 0);
            $this->assertSame($role === 'super_admin', $user->fresh()->is_active);
        }
        $this->assertDatabaseHas('activity_logs', ['event' => 'account.recover', 'subject_id' => $user->id]);
    }

    public function test_concurrent_integrated_creation(): void
    {
        if (! $this->mysql) {
            $this->markTestSkipped('MySQL only');
        }
        $email = bin2hex(random_bytes(10)).'@example.test';
        $division = Division::create(['name' => uniqid()]);
        $workers = [];
        $barrier = sys_get_temp_dir().'/profile-'.bin2hex(random_bytes(10));
        mkdir($barrier);
        foreach ([0, 1] as $i) {
            $worker = new Process([PHP_BINARY, base_path('tests/Support/account-worker.php'), $i, $barrier, $email, $division->id], base_path(), ['AUTH_MODE' => config('identity.mode'), 'TEST_BEARER' => $this->account('admin')->createToken('test')->plainTextToken]);
            $worker->start();
            $workers[] = $worker;
        }
        foreach ($workers as $worker) {
            $this->assertSame(0, $worker->wait());
            $statuses[] = (int) $worker->getOutput();
        }
        sort($statuses);
        $this->assertSame([201, 409], $statuses);
        $this->assertSame(1, User::whereEmail($email)->sole()->employee()->count());
    }

    public function test_concurrent_logout_records_once(): void
    {
        if (!$this->mysql) {
            $this->markTestSkipped('MySQL only');
        }
        $owner = $this->account('operator');
        $bearer = $owner->createToken('test')->plainTextToken;
        $other = $owner->createToken('test')->plainTextToken;
        $barrier = sys_get_temp_dir().'/logout-'.bin2hex(random_bytes(10));
        mkdir($barrier);
        foreach ([0, 1] as $i) {
            $worker = new Process([PHP_BINARY, base_path('tests/Support/account-worker.php'), $i, $barrier, $owner->id, 'logout'],
                base_path(), ['AUTH_MODE' => config('identity.mode'), 'TEST_BEARER' => $bearer]);
            $worker->start();
            $workers[] = $worker;
        }
        foreach ($workers as $worker) {
            $this->assertSame(0, $worker->wait());
            $this->assertSame('200', $worker->getOutput());
        }
        $this->assertSame(1, ActivityLog::where('actor_id', $owner->id)->where('event', 'auth.logout')->count());
        $this->withToken($bearer)->getJson('/api/auth/me')->assertUnauthorized();
        auth()->forgetGuards();
        $this->withToken($other)->getJson('/api/auth/me')->assertOk();
    }

    public function test_concurrent_super_admins(): void
    {
        if (! $this->mysql) {
            $this->markTestSkipped('MySQL only');
        }
        $barrier = sys_get_temp_dir().'/accounts-'.bin2hex(random_bytes(10));
        mkdir($barrier);
        foreach ([0, 1] as $i) {
            $worker = new Process([PHP_BINARY, base_path('tests/Support/account-worker.php'), $i, $barrier, bin2hex(random_bytes(10)).'@example.test'], base_path());
            $worker->start();
            $workers[] = $worker;
        }
        foreach ($workers as $worker) {
            $this->assertSame(0, $worker->wait());
            $statuses[] = (int) $worker->getOutput();
        }
        sort($statuses);
        $this->assertSame([201, 409], $statuses);
        $this->assertTrue(User::whereRole('super_admin')->sole()->is_active);
    }
}
