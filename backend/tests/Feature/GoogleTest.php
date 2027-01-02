<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\GoogleIdentity;
use Firebase\JWT\JWT;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Symfony\Component\Process\Process;
use Tests\IdentityTestCase;

class GoogleTest extends IdentityTestCase
{
    private const START = '/api/internal/auth/google/start';

    private const EXCHANGE = '/api/internal/auth/google/exchange';

    private const SESSION = '/api/internal/auth/session';

    private const CLIENT = 'qa.apps.googleusercontent.com';

    private array $jwks;

    private $key;

    protected function setUp(): void
    {
        parent::setUp();
        config(['identity.mode' => 'dual', 'identity.client' => self::CLIENT]);
        $this->withHeaders(['X-Alego-Mode' => 'dual', 'X-Alego-Client' => self::CLIENT]);
        $this->key = $this->newKey();
        $rsa = openssl_pkey_get_details($this->key)['rsa'];
        $this->jwks = ['keys' => [['kid' => 'qa', 'alg' => 'RS256', 'kty' => 'RSA', 'use' => 'sig', 'n' => JWT::urlsafeB64Encode($rsa['n']), 'e' => JWT::urlsafeB64Encode($rsa['e'])]]];
        Http::fake([GoogleIdentity::JWKS => Http::response($this->jwks, 200, ['Cache-Control' => 'max-age=300'])]);
    }

    private function account(string $role, bool $active = true): User
    {
        return User::create(['name' => 'QA', 'email' => bin2hex(random_bytes(8)).'@example.test', 'password' => bin2hex(random_bytes(16)), 'role' => $role, 'is_active' => $active]);
    }

    private function newKey()
    {
        $config = tempnam(sys_get_temp_dir(), 'cnf');
        try {
            return openssl_pkey_new(['config' => $config, 'private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA]);
        } finally {
            unlink($config);
        }
    }

    private function claims(User $user): array
    {
        $nonce = bin2hex(random_bytes(24));
        $this->postJson(self::START, compact('nonce'))->assertOk();

        return ['nonce' => $nonce, 'aud' => self::CLIENT, 'iss' => 'https://accounts.google.com', 'iat' => time(), 'exp' => time() + 300,
            'sub' => bin2hex(random_bytes(12)), 'email_verified' => true, 'email' => $user->email, 'hd' => 'example.test'];
    }

    private function exchange(array $claims, $key = null)
    {
        return $this->postJson(self::EXCHANGE, ['id_token' => JWT::encode($claims, $key ?? $this->key, 'RS256', 'qa')]);
    }

    public function test_claims_signature_and_exchange_auth(): void
    {
        $user = $this->account('employee');
        $c = $this->claims($user);
        $this->exchange($c, $this->newKey())->assertUnauthorized();
        foreach (['aud' => 'wrong', 'azp' => 'wrong', 'iss' => 'wrong', 'exp' => time() - 5, 'iat' => time() + 60, 'email_verified' => false,
            'email' => 'absent@example.test', 'sub' => '', 'nonce' => str_repeat('x', 42)] as $key => $val) {
            $this->exchange([$key => $val] + $c)->assertUnauthorized();
        }
        foreach (['email', 'nonce', 'hd', 'sub', 'exp', 'iat', 'iss', 'aud', 'email_verified'] as $key) {
            $this->exchange(array_diff_key($c, [$key => true]))->assertUnauthorized();
        }
        $this->assertNull($user->fresh()->google_subject);
        $this->assertSame(0, $user->tokens()->count());
        $this->exchange($this->claims($this->account('admin', false)))->assertUnauthorized();
        $this->withHeader('X-Alego-Exchange', 'invalid')->exchange($c)->assertUnauthorized();
    }

    public function test_binding_replay_devices_logout_and_expiry(): void
    {
        $u = $this->account('employee');
        $u->update(['email' => bin2hex(random_bytes(8)).'@gmail.com']);
        $c = $this->claims($u);
        unset($c['hd']);
        $a = $this->exchange($c)->assertOk()->assertJsonMissingPath('data.token')->assertJsonPath('data.user.profile_ready', false)->json('data');
        $this->assertSame($c['sub'], $u->fresh()->google_subject);
        $events = DB::table('activity_logs')->where('actor_id', $u->id)
            ->whereIn('event', ['auth.login', 'auth.google.linked'])->pluck('request_id');
        $this->assertCount(2, $events);
        $this->assertCount(1, $events->unique());
        $this->exchange($c)->assertUnauthorized();
        $this->postJson(self::START, ['nonce' => $c['nonce']])->assertUnauthorized();
        $this->exchange($this->claims($u))->assertUnauthorized();
        $other = $this->account('employee');
        $this->exchange(['sub' => $c['sub']] + $this->claims($other))->assertUnauthorized();
        $b = $this->exchange(['sub' => $c['sub']] + $this->claims($u))->assertOk()->json('data');
        $this->assertNotSame($a['sid'], $b['sid']);
        $this->assertSame(2, $u->tokens()->count());
        $this->assertEqualsWithDelta(time() + 86400, $a['expires'], 5);
        $token = $this->postJson(self::SESSION, ['sid' => $a['sid']])->assertOk()->json('data.token');
        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();
        auth()->forgetGuards();
        $this->postJson(self::SESSION, ['sid' => $a['sid']])->assertUnauthorized();
        $this->postJson(self::SESSION, ['sid' => $b['sid']])->assertOk();
        $this->travel(24)->hours();
        $this->postJson(self::SESSION, ['sid' => $b['sid']])->assertUnauthorized();
        $this->travelBack();
    }

    private function profileFields(User $user):array
    {
        $division=\App\Models\Division::create(['name'=>uniqid()]);
        $user->employee()->create(['employee_code'=>'QA'.$user->id,'position'=>'QA','join_date'=>'2026-01-01','division_id'=>$division->id]);
        return ['name'=>$user->name,'email'=>$user->email,'role'=>$user->role,'division_id'=>$division->id,'position'=>'QA','join_date'=>'2026-01-01'];
    }

    public function test_lifecycle_and_google_only(): void
    {
        $u=$this->account('employee');
        $fields=$this->profileFields($u);
        $this->exchange($this->claims($u))->assertOk();
        $c=$this->claims($u);
        $this->withToken($this->account('super_admin')->createToken('google',['*'],now()->addHour())->plainTextToken);
        $fields['email']=bin2hex(random_bytes(10)).'@example.test';
        $this->putJson('/api/employees/'.$u->employee->id,$fields)->assertOk();
        $this->assertSame(0,$u->tokens()->count());
        $this->assertNull($u->fresh()->google_subject);
        $this->assertNull($u->fresh()->email_verified_at);
        $this->exchange($c)->assertUnauthorized();
        $this->exchange($this->claims($u->fresh()))->assertOk();
        config(['identity.mode' => 'google']);
        $this->withHeader('X-Alego-Mode', 'google')->postJson('/api/auth/login', [])->assertForbidden();
        $fields['email']=bin2hex(random_bytes(10)).'@example.test';
        $id=$this->postJson('/api/employees',$fields)->assertCreated()->json('data.user_id');
        $this->assertNull(User::findOrFail($id)->password);
        config(['identity.mode' => 'invalid']);
        $this->postJson(self::START, [])->assertStatus(503);
    }

    private function worker(string $path, int $index, array $claims): Process
    {
        $p = new Process([PHP_BINARY, base_path('tests/Support/google-worker.php'), $path, $index], base_path(), [
            'QA_AUTH_MODE'=>config('identity.mode'), 'TEST_PROOF' => JWT::encode($claims, $this->key, 'RS256', 'qa'), 'QA_JWKS' => json_encode($this->jwks), 'TEST_SECRET' => config('identity.exchange'),
        ]);
        $p->start();

        return $p;
    }

    public function test_concurrent_binding_and_lifecycle_mysql(): void
    {
        if (! $this->mysql) {
            $this->markTestSkipped('Requires MySQL');
        }
        $u = $this->account('employee');
        $path = sys_get_temp_dir().'/oauth-'.bin2hex(random_bytes(8));
        mkdir($path);
        $workers = [$this->worker($path, 0, $this->claims($u)), $this->worker($path, 1, $this->claims($u))];
        foreach ($workers as $p) {
            $this->assertSame(0, $p->wait());
            $statuses[] = (int) $p->getOutput();
        }
        sort($statuses);
        $this->assertSame([200, 401], $statuses);
        $this->assertSame(1, $u->tokens()->count());
        $actor = $this->account('super_admin');
        $this->withToken($actor->createToken('qa')->plainTextToken);
        foreach (['deactivate' => ['is_active'=>false], 'role'=>['role'=>'admin'], 'identity'=>['email'=>bin2hex(random_bytes(7)).'@gmail.com']] as $action=>$fields) {
            $user = $this->account('employee');
            $fields += $this->profileFields($user);
            $c = $this->claims($user);
            $path = sys_get_temp_dir().'/oauth-'.bin2hex(random_bytes(8));
            mkdir($path);
            DB::transaction(function () use ($path, $c, $action, $user, $fields, &$process) {
                DB::table('account_locks')->where('id', 1)->lockForUpdate()->first();
                $process = $this->worker($path, 0, $c);
                $end = microtime(true) + 12;
                while (! file_exists($path.'/0')) {
                    if (microtime(true) > $end) {
                        $this->fail('Worker did not reach lock');
                    }
                    usleep(10000);
                }
                touch($path.'/1');
                $response = $this->putJson('/api/employees/'.$user->employee->id, $fields);
                $action === 'role' ? $response->assertUnprocessable() : $response->assertOk();
            });
            $this->assertSame(0, $process->wait());
            $this->assertSame($action === 'role' ? 200 : 401, (int) $process->getOutput());
            $this->assertSame('employee', $user->fresh()->role);
            $this->assertSame($action === 'role' ? 1 : 0, $user->tokens()->count());
        }
    }

    public function test_privileged_identity_and_reset_permissions(): void
    {
        $actor = $this->account('operator');
        $privileged = $this->account('super_admin');
        $admin = $this->account('admin');
        $path = '/api/accounts/'.$privileged->id;
        $first = $this->exchange($this->claims($privileged))->assertOk()->json('data.sid');
        $this->withToken($actor->createToken('qa')->plainTextToken);
        $this->postJson($path.'/unlink', ['confirm'=>true])->assertNotFound();
        $this->postJson($path.'/identity', ['confirm'=>true,'email'=>$admin->email])->assertNotFound();
        $this->postJson('/api/accounts/'.$admin->id.'/identity',['email'=>$actor->email])->assertNotFound();
        auth()->forgetGuards();
        $this->withToken($privileged->createToken('qa')->plainTextToken);
        $this->postJson($path.'/unlink',['confirm'=>true])->assertNotFound();
        $this->postJson($path.'/identity',['confirm'=>true,'email'=>'other@example.test'])->assertNotFound();
        $this->postJson(self::SESSION,['sid'=>$first])->assertOk();
        $this->getJson($path)->assertNotFound();
    }

    public function test_linked_administrative_accounts_keep_their_identity_without_an_employee(): void
    {
        config(['identity.mode' => 'hybrid']);
        $this->withHeader('X-Alego-Mode', 'hybrid');
        foreach (['admin', 'operator'] as $role) {
            $user = $this->account($role);
            $subject = bin2hex(random_bytes(12));
            $user->update(['google_subject' => $subject]);
            $this->exchange(['sub' => $subject] + $this->claims($user))->assertOk()
                ->assertJsonPath('data.user.id', $user->id)->assertJsonPath('data.user.profile_ready', true);
            $this->assertNull($user->fresh()->employee);
            $this->assertSame($subject, $user->fresh()->google_subject);
            if ($role === 'admin') {
                $legacy = $user->employee()->create(['employee_code' => 'LEG'.$user->id]);
                $this->exchange(['sub' => $subject] + $this->claims($user))->assertOk()
                    ->assertJsonPath('data.user.id', $user->id);
                $this->assertSame($legacy->id, $user->fresh()->employee->id);
                $legacy->update(['archived_at' => now()]);
                $this->exchange(['sub' => $subject] + $this->claims($user))->assertUnauthorized();
            }
        }
    }

    public function test_ambiguous_email_does_not_link_or_start_a_session(): void
    {
        $user = $this->account('admin');
        $user->update(['password' => $password = bin2hex(random_bytes(12))]);
        $other = $this->account('operator');
        $other->update(['email' => ' '.$user->email]);
        $this->exchange($this->claims($user))->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => $password])->assertUnauthorized();
        foreach ([$user, $other] as $account) {
            $this->assertNull($account->fresh()->google_subject);
            $this->assertFalse($account->tokens()->exists());
        }
    }

    public function test_case_sensitive_subjects_and_normalized_email(): void
    {
        $one = $this->account('employee');
        $two = $this->account('employee');
        $sub = 'ABC'.bin2hex(random_bytes(10));
        $this->exchange(['sub'=>$sub,'email'=>strtoupper($one->email)]+$this->claims($one))->assertOk();
        $this->exchange(['sub'=>strtolower($sub)]+$this->claims($two))->assertOk();
        $this->exchange(['sub'=>$sub]+$this->claims($two))->assertUnauthorized();
        $this->assertSame($one->email,$one->fresh()->email);
        $this->assertSame(1,$two->tokens()->count());
    }

    public function test_mode_mismatch_and_missing_configuration_fail_closed(): void
    {
        $this->withHeader('X-Alego-Mode','credentials')->postJson(self::START,[])->assertUnauthorized();
        config(['identity.mode'=>'credentials']);
        $this->postJson(self::START,[])->assertForbidden();
        config(['identity.mode'=>'dual','identity.client'=>null]);
        $this->withHeader('X-Alego-Mode','dual')->postJson(self::START,[])->assertStatus(503);
        config(['identity.client'=>self::CLIENT,'identity.exchange'=>null]);
        $this->postJson('/api/auth/login',[])->assertStatus(503);
    }

    public function test_recovery_and_rollback(): void
    {
        $user = $this->account('super_admin');
        $this->exchange($this->claims($user))->assertOk();
        $new = bin2hex(random_bytes(6)).'@gmail.com';
        $this->artisan('alego:recover-super-admin', ['id' => $user->id, '--replace-email' => true])
            ->expectsQuestion('Email Super Admin', $user->email)->expectsQuestion('Email Google pengganti', $new)
            ->expectsQuestion('Ulangi email pengganti', $new)
            ->expectsConfirmation("Ganti identitas Super Admin #$user->id dan hapus tautan Google?", 'yes')
            ->expectsConfirmation("Aktifkan kembali Super Admin #$user->id dan cabut sesi lama?", 'yes')->assertSuccessful();
        $this->assertNull($user->fresh()->google_subject);
        $this->assertSame($new, $user->fresh()->email);
        $this->assertSame(0, $user->tokens()->count());
        $this->assertDatabaseHas('activity_logs',['event'=>'account.recover','subject_id'=>$user->id]);
        $this->exchange($this->claims($user->fresh()))->assertOk();
        $this->assertNotNull($user->fresh()->google_subject);
        $user=$this->account('admin');
        $claims = $this->claims($user->fresh());
        DB::connection()->beforeExecuting(function ($sql) {
            if (str_contains($sql,'activity_logs')) {
                throw new \RuntimeException('audit failed');
            }
        });
        $this->exchange($claims)->assertStatus(500);
        $this->assertNull($user->fresh()->google_subject);
        $this->assertSame(0,$user->tokens()->count());
    }
    private function hybridAdmin(): array
    {
        config(['identity.mode'=>'hybrid']);
        $this->withHeader('X-Alego-Mode','hybrid');
        $admin=$this->account('super_admin');
        $password=bin2hex(random_bytes(16));
        $admin->update(compact('password'));
        $token=$this->loginToken(['email'=>$admin->email,'password'=>$password]);
        $this->withToken($token);
        return [$admin,$password,$token];
    }

    public function test_hybrid_matrix_and_old_grants(): void
    {
        $admin=$this->account('super_admin');
        $claims=$this->claims($admin);
        $sid=$this->exchange($claims)->assertOk()->json('data.sid');
        $bearer=$this->postJson(self::SESSION,compact('sid'))->json('data.token');
        config(['identity.mode'=>'hybrid']);
        $this->withHeader('X-Alego-Mode','hybrid');
        $this->postJson(self::SESSION,compact('sid'))->assertUnauthorized();
        $this->withToken($bearer)->getJson('/api/auth/me')->assertUnauthorized();
        $this->exchange(['sub'=>$claims['sub']]+$this->claims($admin))->assertUnauthorized();
        foreach(['employee','admin','operator'] as $role){
            $u=$this->account($role);
            $u->update(['password'=>$p=bin2hex(random_bytes(12))]);
            $this->postJson('/api/auth/login',['email'=>$u->email,'password'=>$p])->assertUnauthorized();
            $this->exchange($this->claims($u))->assertOk();
        }
        $this->assertTrue(DB::table('activity_logs')->where('event','auth.failed')->exists());
    }

    public function test_hybrid_password_lifecycle(): void
    {
        [$user]=$this->hybridAdmin();
        $email=bin2hex(random_bytes(8)).'@example.test';
        $this->postJson('/api/accounts',['name'=>'Synthetic','role'=>'super_admin','email'=>$email])->assertNotFound();
        $email=$user->email;
        $temp=app(\App\UseCases\Account\ManageAccounts::class)->recover($user->id,$email,'test',null,true);
        $user->refresh();
        $this->assertTrue(strlen($temp)>=24 && password_verify($temp,$user->password));
        $this->assertFalse(str_contains(DB::table('activity_logs')->pluck('properties')->implode(' '),$temp));
        $login=['email'=>$email,'password'=>$temp];
        $first=$this->loginToken($login);
        $second=$this->loginToken($login);
        auth()->forgetGuards();
        $this->withToken($first)->getJson('/api/auth/me')->assertJsonPath('data.must_change_password',true);
        foreach(['employees','divisions','work-schedule','daily-reports/monitoring'] as $path)
            $this->getJson('/api/'.$path)->assertForbidden();
        $new=bin2hex(random_bytes(32));
        $fields=['current_password'=>$temp,'password'=>$new,'password_confirmation'=>$new];
        foreach([['password'=>'short','password_confirmation'=>'short'],['password_confirmation'=>'wrong'],['current_password'=>'wrong'],['password'=>$temp,'password_confirmation'=>$temp],['password'=>str_repeat('a',73),'password_confirmation'=>str_repeat('a',73)]] as $bad)
            $this->postJson('/api/auth/password',$bad+$fields)->assertUnprocessable();
        $this->postJson('/api/auth/password',$fields)->assertOk();
        $this->assertSame(1,$user->tokens()->count());
        auth()->forgetGuards();
        $this->withToken($first)->getJson('/api/auth/me')->assertOk()->assertJsonMissingPath('data.must_change_password');
        auth()->forgetGuards();
        $this->withToken($second)->getJson('/api/auth/me')->assertUnauthorized();
        $this->postJson('/api/auth/login',$login)->assertUnauthorized();
        $this->withToken($this->loginToken(['email'=>$email,'password'=>$new]))->getJson('/api/employees')->assertOk();
        $this->postJson('/api/auth/password',$fields)->assertStatus(429);
    }

    public function test_hybrid_emergency_recovery(): void
    {
        [$u]=$this->hybridAdmin();
        $u->update(['google_subject'=>bin2hex(random_bytes(10))]);
        $plain=app(\App\UseCases\Account\ManageAccounts::class)->recover($u->id,$u->email,'test',null,true);
        $this->assertTrue($u->fresh()->must_change_password && !$u->fresh()->google_subject && !$u->tokens()->exists());
        $u->update(['password_expires_at'=>now()->subMinute()]);
        $this->postJson('/api/auth/login',['email'=>$u->email,'password'=>$plain])->assertUnauthorized();
        $this->artisan('alego:recover-super-admin',['id'=>$u->id,'--replace-email'=>true])->assertFailed();
        $this->artisan('alego:recover-super-admin',['id'=>$u->id,'--reset-password'=>true])
            ->expectsConfirmation("Reset kata sandi Super Admin #$u->id dan hapus tautan Google?",'yes')
            ->expectsQuestion('Email Super Admin',$u->email)
            ->expectsConfirmation("Aktifkan kembali Super Admin #$u->id dan cabut sesi lama?",'yes')->assertSuccessful();
        $this->assertTrue($u->fresh()->password_expires_at->isFuture() && !password_verify($plain,$u->fresh()->password));
        $this->assertTrue($u->fresh()->must_change_password);
    }

    public function test_hybrid_cutover_is_idempotent_and_bootstrap_never_repairs_accounts(): void
    {
        $admin=$this->account('super_admin');
        $admin->update(['password'=>$p=bin2hex(random_bytes(16))]);
        $this->exchange($this->claims($admin))->assertOk();
        $before=$admin->fresh()->getAttributes();
        $env = \Illuminate\Support\Env::getRepository();
        $bootstrap = ['ALEGO_BOOTSTRAP_EMAIL'=>$admin->email, 'ALEGO_BOOTSTRAP_OPERATOR_EMAIL'=>$this->account('operator')->email];
        $previous = [];
        try {
            foreach ($bootstrap as $name=>$email) {
                $previous[$name] = $env->get($name);
                $env->clear($name);
                $this->assertTrue($env->set($name, $email));
            }
            $this->seed(\Database\Seeders\DatabaseSeeder::class);
        } finally {
            foreach ($previous as $name=>$value) {
                $env->clear($name);
                if ($value !== null) $env->set($name, $value);
            }
        }
        $this->assertTrue($before===$admin->fresh()->getAttributes());
        $this->artisan('alego:prepare-hybrid',['id'=>$admin->id,'--apply'=>true])
            ->expectsConfirmation('Cutover disetujui, akses dibatasi, backup dan recovery diverifikasi?','yes')
            ->expectsQuestion('Kata sandi permanen Super Admin',bin2hex(random_bytes(16)))->assertFailed();
        $this->assertTrue($before===$admin->fresh()->getAttributes());
        for($i=0;$i<2;$i++){
            $this->artisan('alego:prepare-hybrid',['id'=>$admin->id,'--apply'=>true])
                ->expectsConfirmation('Cutover disetujui, akses dibatasi, backup dan recovery diverifikasi?','yes')
                ->expectsQuestion('Kata sandi permanen Super Admin',$p)->assertSuccessful();
        }
        $this->assertTrue(!$admin->fresh()->google_subject && !$admin->tokens()->exists() && $admin->fresh()->password===$before['password']);
        $this->assertSame(1,DB::table('activity_logs')->where('event','auth.hybrid.unlink')->where('subject_id',$admin->id)->count());
    }
    public function test_hybrid_employee_identity_race_mysql(): void
    {
        if (!$this->mysql) $this->markTestSkipped('Requires MySQL');
        $this->hybridAdmin();
        $user=$this->account('employee');
        $c=$this->claims($user);
        $fields=['email'=>bin2hex(random_bytes(10)).'@example.test']+$this->profileFields($user);
        $path=sys_get_temp_dir().'/oauth-'.bin2hex(random_bytes(8));
        mkdir($path);
            DB::transaction(function () use ($path, $c, $user, $fields, &$process) {
                DB::table('account_locks')->where('id', 1)->lockForUpdate()->first();
                $process = $this->worker($path, 0, $c);
                $end = microtime(true) + 12;
                while (! file_exists($path.'/0')) {
                    if (microtime(true) > $end) {
                        $this->fail('Worker did not reach lock');
                    }
                    usleep(10000);
                }
                touch($path.'/1');
                $this->putJson('/api/employees/'.$user->employee->id, $fields)->assertOk();
            });
            $this->assertSame(0, $process->wait());
            $this->assertSame(401, (int) $process->getOutput());
            $this->assertSame(0, $user->tokens()->count());
        $this->assertSame($fields['email'],$user->fresh()->email);
    }

    public function test_hybrid_login_limit(): void
    {
        [$admin]=$this->hybridAdmin();
        $login=['email'=>$admin->email,'password'=>bin2hex(random_bytes(12))];
        for($i=0;$i<6;$i++) $this->postJson('/api/auth/login',$login)->assertUnauthorized();
        $this->postJson('/api/auth/login',$login)->assertStatus(429);
    }

    public function test_hybrid_change_audit_rollback(): void
    {
        [$admin,$current]=$this->hybridAdmin();
        $password=bin2hex(random_bytes(18));
        DB::connection()->beforeExecuting(function ($sql) {
            if (str_contains($sql,'activity_logs')) throw new \RuntimeException('audit failed');
        });
        $this->postJson('/api/auth/password',['current_password'=>$current,'password'=>$password,'password_confirmation'=>$password])->assertStatus(500);
        $this->assertTrue(password_verify($current,$admin->fresh()->password));
        $this->assertSame(1,$admin->tokens()->count());
    }
    public function test_fresh_bootstrap_and_controlled_dual_password_change(): void
    {
        if ($this->mysql) {
            $this->markTestSkipped('Requires an empty in-memory database.');
        }
        $old=bin2hex(random_bytes(16));
        $email=bin2hex(random_bytes(8)).'@example.test';
        $env=\Illuminate\Support\Env::getRepository();
        $values=['ALEGO_BOOTSTRAP_EMAIL'=>$email,'ALEGO_BOOTSTRAP_OPERATOR_EMAIL'=>'operator@example.test','ALEGO_BOOTSTRAP_PASSWORD'=>$old,'ALEGO_BOOTSTRAP_DEMO'=>'false'];
        foreach ($values as $name=>$value) {
            $previous[$name]=$env->get($name);
            $env->clear($name);
            $this->assertTrue($env->set($name,$value));
        }
        try {
            $this->seed(\Database\Seeders\DatabaseSeeder::class);
            $this->assertSame(2,User::count());
            $this->assertNull(User::whereRole('operator')->sole()->password);
            $this->seed(\Database\Seeders\DatabaseSeeder::class);
            $this->assertSame(2,User::count());
            $admin=User::whereRole('super_admin')->sole();
            $this->assertTrue(password_verify($old,$admin->password) && !$admin->must_change_password);
            $this->withToken($this->loginToken(['email'=>$email,'password'=>$old]));
            $this->getJson('/api/auth/me')->assertJsonPath('data.can_change_password',true);
            $new=bin2hex(random_bytes(4));
            $short=substr($new,0,7);
            $this->postJson('/api/auth/password',['current_password'=>$old,'password'=>$short,'password_confirmation'=>$short])->assertUnprocessable();
            $this->postJson('/api/auth/password',['current_password'=>$old,'password'=>$new,'password_confirmation'=>$new])->assertOk();
            $this->assertSame(1,$admin->tokens()->count());
            $this->assertTrue(password_verify($new,$admin->fresh()->password));
            $env->clear('ALEGO_BOOTSTRAP_EMAIL');
            $env->set('ALEGO_BOOTSTRAP_EMAIL', 'conflict@example.test');
            $snapshot=$admin->fresh()->getAttributes();
            try {
                $this->seed(\Database\Seeders\DatabaseSeeder::class);
                $this->fail('Conflicting roles must block bootstrap');
            } catch (\RuntimeException $error) {
                $this->assertStringContainsString('conflicts',$error->getMessage());
            }
            $this->assertTrue($admin->fresh()->getAttributes()===$snapshot);
        } finally {
            foreach ($previous as $name=>$value) {
                $env->clear($name);
                if ($value!==null) $env->set($name,$value);
            }
        }
    }
}
