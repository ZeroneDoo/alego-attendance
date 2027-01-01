<?php

namespace Tests\Feature;

use App\Models\Division;
use App\Models\User;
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
            $this->withToken($this->account($role)->createToken('test')->plainTextToken)->getJson($path)->assertForbidden();
        }
        auth()->forgetGuards();
        $op=$this->account('operator');
        $this->withToken($op->createToken('test')->plainTextToken);
        foreach (['auth.login','private.raw'] as $event) {
            \App\Models\ActivityLog::create(['subject_type'=>User::class,'subject_id'=>$op->id,'event'=>$event,
                'created_at'=>'2020-01-01 19:00:00','properties'=>['token'=>'DO_NOT_RETURN'],'user_agent'=>'DO_NOT_RETURN']);
        }
        $this->getJson($path.'?module=Autentikasi&search=Login')->assertOk()->assertJsonPath('data.items.0.actor','QA')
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
        $this->patchJson($path, ['is_active' => false] + $employee)->assertOk();
        $this->postJson($path.'/archive')->assertOk();
        $this->postJson($path.'/restore')->assertOk();
        $this->assertFalse($owner->fresh()->is_active);
        $this->assertSame($data['id'], $owner->fresh()->employee->id);
        foreach (User::ROLES as $role) {
            auth()->forgetGuards();
            $this->withToken($this->account($role)->createToken('test')->plainTextToken);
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

    public function test_recovery(): void
    {
        foreach (['employee', 'super_admin'] as $role) {
            $user = $this->account($role, false);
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

    public function test_concurrent_super_admins(): void
    {
        if (! $this->mysql) {
            $this->markTestSkipped('MySQL only');
        }
        $admins = [$this->account('super_admin'), $this->account('super_admin')];
        $barrier = sys_get_temp_dir().'/accounts-'.bin2hex(random_bytes(10));
        mkdir($barrier);
        foreach ($admins as $i => $actor) {
            $worker = new Process([PHP_BINARY, base_path('tests/Support/account-worker.php'), $i, $barrier, $admins[1 - $i]->id], base_path(), ['AUTH_MODE' => config('identity.mode'), 'TEST_BEARER' => $actor->createToken('test')->plainTextToken]);
            $worker->start();
            $workers[] = $worker;
        }
        foreach ($workers as $worker) {
            $this->assertSame(0, $worker->wait());
            $statuses[] = (int) $worker->getOutput();
        }
        sort($statuses);
        $this->assertSame([404, 404], $statuses);
        $this->assertSame(2,User::whereKey(array_column($admins,'id'))->where('is_active',true)->count());
    }
}
