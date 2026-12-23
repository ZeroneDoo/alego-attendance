<?php

namespace Tests\Feature;

use App\Models\User;
use App\Repositories\MonitoringRepository;
use App\Services\ApplicationSessions;
use App\Services\Monitoring\Health;
use App\Services\Monitoring\Metrics;
use App\Services\Monitoring\MonitorSchedule;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Process\Process;
use Tests\TestCase;

class MonitoringTest extends TestCase
{
    private bool $mysql;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertTrue(app()->environment('testing'));
        config(['services.attendance_geocoding.url' => null, 'cache.default' => 'array']);
        $this->mysql = getenv('ALEGO_TEST_MYSQL') === '1';
        if ($this->mysql) {
            $this->assertSame('mysql', DB::getDriverName());
            $this->assertMatchesRegularExpression('/^alego_attendance_test_[a-f0-9]{12}$/', DB::getDatabaseName());
            $this->assertSame('127.0.0.1', DB::connection()->getConfig('host'));
            $this->assertSame('19361', (string) DB::connection()->getConfig('port'));
            $active = DB::selectOne('SELECT DATABASE() AS db, @@port AS port, VERSION() AS version');
            $this->assertSame(DB::getDatabaseName(), $active->db);
            $this->assertSame(19361, (int) $active->port);
            $this->assertStringStartsWith('8.', $active->version);
        } else {
            config(['database.default' => 'sqlite', 'database.connections.sqlite.database' => ':memory:',
                'database.connections.sqlite.url' => null]);
            DB::purge('sqlite');
        }
        $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
    }

    private function account(string $role, bool $active = true): User
    {
        return User::create(['name' => 'QA', 'email' => bin2hex(random_bytes(8)).'@example.test', 'password' => bin2hex(random_bytes(16)), 'role' => $role, 'is_active' => $active]);
    }

    private function at(string $date): void
    {
        $this->travelTo(Carbon::parse($date, 'Asia/Jakarta'));
    }

    public function test_authorization_privacy_and_failure_isolation(): void
    {
        $url = '/api/monitoring/';
        $this->getJson($url.'overview')->assertUnauthorized();
        foreach (['employee', 'admin', 'super_admin', 'operator'] as $role) {
            auth()->forgetGuards();
            $user = $this->account($role);
            $this->withToken($user->createToken('test')->plainTextToken);
            foreach (['overview', 'health', 'performance', 'traffic', 'anomalies', 'errors'] as $section) {
                $this->getJson($url.$section)->assertStatus($role === 'operator' ? 200 : 403);
            }
        }
        $this->getJson($url.'traffic?interval=year')->assertUnprocessable();
        $this->getJson($url.'traffic?from=2001-01-01')->assertUnprocessable();
        $this->assertSame(0, DB::table('monitor_requests')->where('route', 'like', 'api/monitoring%')->count());
        $this->getJson('/api/employees/123456?private=private-value')->assertForbidden();
        $this->getJson('/api/never-private-value')->assertNotFound();
        $this->getJson($url.'errors')->assertOk()->assertDontSee('private-value')->assertDontSee('123456');
        $this->assertTrue(DB::table('monitor_requests')->where('route', 'api/employees/{employee}')->where('client_errors', '>', 0)->exists());
        $this->postJson('/api/telemetry/view')->assertNoContent();
        DB::connection()->beforeExecuting(function ($sql) {
            if (str_contains($sql, 'monitor_')) {
                throw new \RuntimeException('simulated');
            }
        });
        $this->postJson('/api/telemetry/view')->assertNoContent();
        $this->getJson('/api/auth/me')->assertOk();
    }

    public function test_visits_sessions_and_midnight(): void
    {
        $this->at('2028-06-01 23:59:20');
        $op = $this->account('operator')->refresh();
        $service = app(Metrics::class);
        $repo = app(MonitoringRepository::class);
        $service->view($op);
        $service->view($op);
        $this->at('2028-06-02 00:00:05');
        $service->view($op);
        $service->view($this->account('admin'));
        config(['identity.mode' => 'hybrid', 'identity.client' => 'qa.apps.googleusercontent.com', 'identity.exchange' => str_repeat('x', 40)]);
        $sessions = app(ApplicationSessions::class);
        $sessions->issue($op, 'google');
        $sessions->issue($op, 'google');
        $op->createToken('hybrid:credentials', ['*'], now()->addDay());
        $data = $repo->report('traffic', ['from' => '2028-06-01', 'interval' => 'day']);
        $this->assertSame(2, $data['sessions']);
        $this->assertEquals($data['today'], $repo->report('traffic', [])['summary']);
        $this->assertSame(2, $data['active_users']);
        $this->assertSame(2, $data['summary']->visitors);
        $this->assertSame(4, (int) $data['summary']->page_views);
        $this->assertSame(2, (int) $data['today']->page_views);
        $this->assertCount(2, $data['trend']);
        $this->assertCount(2, $data['roles']);
        $this->travel(6)->minutes();
        $this->assertSame(0, $repo->report('traffic', [])['active_users']);
        $sessions->revoke($op, 'test');
        $this->assertSame(0, $repo->report('traffic', [])['sessions']);
    }

    public function test_anomalies_and_retention(): void
    {
        $this->at('2029-01-15 11:59:00');
        $now = now()->timestamp;
        $service = app(Metrics::class);
        $schedule = app(MonitorSchedule::class);
        $r = Request::create('/api/example?payload=do-not-store');
        for ($i = 0; $i < 20; $i++) {
            $service->request($r, $i < 2 ? 500 : 200, $i < 2 ? 1501 : 100);
        }
        $report = app(MonitoringRepository::class)->report('performance', []);
        $this->assertSame(20, $report['summary']['requests']);
        $this->assertSame(18, $report['summary']['success']);
        $this->assertEquals(240.1, $report['summary']['average_ms']);
        $this->assertSame(2000, $report['summary']['p95_ms']);
        $this->assertEquals(10, $report['summary']['error_percent']);
        foreach ([1, 2, 3] as $days) {
            DB::table('monitor_requests')->insert(['bucket' => $now - 86400 * $days, 'method' => 'GET', 'route' => 'api/example', 'hits' => 5]);
        }
        $login = Request::create('/api/auth/login', 'POST');
        $login->attributes->set('monitor.failure_source', hash('sha256', 'browser'));
        for ($i = 0; $i < 5; $i++) {
            $service->request($login, 401, 15);
        }
        $this->assertNotSame($login->ip(), DB::table('monitor_failures')->value('source'));
        DB::table('monitor_state')->update(['started' => $now - 300, 'heartbeat' => null]);
        $this->at('2029-01-15 12:00:00');
        $schedule->tick();
        $schedule->tick();
        $this->assertSame(5, DB::table('monitor_alerts')->whereNull('resolved_at')->count());
        $this->assertSame(5, (int) DB::table('monitor_alerts')->sum('occurrences'));
        $this->travel(1)->minutes();
        $schedule->tick();
        $this->assertSame(5, DB::table('monitor_alerts')->count());
        $this->assertSame(2, DB::table('monitor_alerts')->where('category', 'latency')->value('occurrences'));
        $health = app(Health::class)->read();
        $this->assertSame('healthy', $health['scheduler']);
        $this->assertSame('unknown', $health['cache']);
        $this->assertSame('healthy', $health['database']);
        $this->assertSame(now()->timestamp, \Illuminate\Support\Facades\Cache::get('monitoring:heartbeat'));
        $this->travel(6)->minutes();
        $this->assertSame('unavailable', app(Health::class)->read()['scheduler']);
        $schedule->tick();
        $this->travel(1)->minutes();
        $schedule->tick();
        $this->assertSame(0, DB::table('monitor_alerts')->whereNull('resolved_at')->count());
        $audit = DB::table('activity_logs')->count();
        $this->travel(31)->days();
        // Independent MySQL workers also write events dated beyond this simulated clock.
        $cutoff = now()->subDays(30)->timestamp;
        $columns = ['requests'=>'bucket', 'alerts'=>'last_seen', 'visits'=>'bucket', 'failures'=>'bucket'];
        foreach ($columns as $name=>$column) {
            $retained[$name] = DB::table('monitor_'.$name)->where($column, '>=', $cutoff)->count();
        }
        $schedule->prune();
        foreach ($columns as $name=>$column) {
            $this->assertSame(0, DB::table('monitor_'.$name)->where($column, '<', $cutoff)->count());
            $this->assertSame($retained[$name], DB::table('monitor_'.$name)->count());
        }
        $this->assertSame($audit, DB::table('activity_logs')->count());
    }

    public function test_failed_login_exclusion_and_threshold_boundaries(): void
    {
        $this->at('2030-05-16 09:00:05');
        config(['identity.mode' => 'hybrid', 'identity.client' => 'qa.apps.googleusercontent.com', 'identity.exchange' => str_repeat('a', 40)]);
        $this->postJson('/api/auth/login', ['email' => 'unknown@example.test', 'password' => bin2hex(random_bytes(12))], [
            'X-Alego-Monitor-Source' => hash('sha256', 'browser'), 'X-Alego-Exchange' => config('identity.exchange'), 'X-Alego-Client' => config('identity.client'), 'X-Alego-Mode' => 'hybrid',
        ])->assertUnauthorized();
        $this->assertSame(1, (int) DB::table('monitor_failures')->where('bucket', now()->startOfMinute()->timestamp)->sum('hits'));
        $this->assertFalse(DB::table('monitor_requests')->where('route', 'api/auth/login')->exists());
        $service = app(Metrics::class);
        $schedule = app(MonitorSchedule::class);
        $request = Request::create('/api/sample');
        for ($i = 0; $i < 20; $i++) {
            $service->request($request, $i === 0 ? 500 : 200, 1500);
        }
        DB::table('monitor_state')->update(['heartbeat' => now()->timestamp]);
        $this->travel(1)->minutes();
        $schedule->tick();
        $this->assertSame(0, DB::table('monitor_alerts')->whereNull('resolved_at')->count());
        $service->request($request, 500, 10001);
        $this->travel(1)->minutes();
        $schedule->tick();
        $this->assertSame(1, DB::table('monitor_alerts')->where('category', 'server_error')->whereNull('resolved_at')->count());
        $this->travel(6)->minutes();
        $schedule->tick();
        for ($i = 0; $i < 20; $i++) {
            $service->request($request, 500, 10001);
        }
        $this->travel(1)->minutes();
        $schedule->tick();
        $this->assertSame(1, DB::table('monitor_alerts')->where('category', 'server_error')->count());
        $this->assertSame(2, DB::table('monitor_alerts')->where('category', 'server_error')->value('occurrences'));
        $this->assertTrue(app(MonitoringRepository::class)->report('performance', [])['summary']['p95_overflow']);
    }

    public function test_operator_filters_and_sort_before_pagination(): void
    {
        $this->at('2030-06-05 08:00:00');
        $this->withToken($this->account('operator')->createToken('test')->plainTextToken);
        $stamp = now()->timestamp;
        for ($i = 1; $i <= 21; $i++) {
            DB::table('monitor_requests')->insert([
                'bucket' => $stamp, 'route' => 'api/item'.$i, 'method' => 'GET',
                'hits' => $i, 'elapsed_ms' => 1000, 'success' => $i,
            ]);
            DB::table('monitor_alerts')->insert([
                'category' => $i === 1 ? 'heartbeat' : 'latency',
                'severity' => $i === 1 ? 'critical' : 'warning',
                'summary' => 'QA', 'occurrences' => 1, 'opened_at' => $stamp, 'last_seen' => $stamp,
                'resolved_at' => $i === 1 ? null : $stamp,
            ]);
        }
        $this->getJson('/api/monitoring/performance?sort=latency')->assertOk()
            ->assertJsonPath('data.items.0.route', 'api/item1')->assertJsonPath('data.last_page', 2);
        $this->getJson('/api/monitoring/performance?sort=requests')->assertOk()->assertJsonPath('data.items.0.route', 'api/item21');
        $this->getJson('/api/monitoring/anomalies?status=active&severity=critical&category=heartbeat')->assertOk()
            ->assertJsonPath('data.total', 1)->assertJsonPath('data.items.0.category', 'heartbeat');
        $this->getJson('/api/monitoring/anomalies?status=resolved')->assertJsonPath('data.total', 20);
        $this->getJson('/api/monitoring/anomalies?severity=invalid')->assertUnprocessable();
    }

    public function test_concurrent_counters_mysql(): void
    {
        if (! $this->mysql) {
            $this->markTestSkipped('Requires isolated MySQL');
        }
        $workers = [];
        for ($i = 0; $i < 4; $i++) {
            $worker = new Process([PHP_BINARY, base_path('tests/Support/monitor-worker.php')], base_path());
            $worker->start();
            $workers[] = $worker;
        }
        foreach ($workers as $worker) {
            $this->assertSame(0,$worker->wait());
        }
        $this->assertSame(200,(int) DB::table('monitor_requests')->where('bucket',Carbon::parse('2031-01-01 00:00:00')->timestamp)->value('hits'));
    }

    public function test_scheduler_mutex_retention_and_shared_bff(): void
    {
        $this->at('2033-01-04 12:04:00');
        config(['identity.mode' => 'hybrid', 'identity.client' => 'qa.apps.googleusercontent.com', 'identity.exchange' => str_repeat('a', 40)]);
        foreach (['a','b','a','b','a','invalid'] as $browser) {
            $this->postJson('/api/auth/login', ['email' => $browser.'@example.test', 'password' => bin2hex(random_bytes(10))], [
                'X-Alego-Exchange' => config('identity.exchange'), 'X-Alego-Client' => config('identity.client'), 'X-Alego-Mode' => 'hybrid',
                'X-Forwarded-For' => '192.0.2.1', 'X-Alego-Monitor-Source' => $browser === 'invalid' ? 'invalid' : hash('sha256', $browser),
            ])->assertUnauthorized();
        }
        $sources = DB::table('monitor_failures')->where('bucket', now()->timestamp)->orderBy('hits')->get();
        $this->assertSame([2,3], $sources->pluck('hits')->all());
        $this->assertNotContains(hash('sha256', 'a'), $sources->pluck('source')->all());
        $metrics = app(Metrics::class);
        foreach (['health','up','monitoring/traffic','telemetry/view','internal/auth/session'] as $path) {
            $metrics->request(Request::create('/api/'.$path), 200, 10);
        }
        $this->assertSame(0, DB::table('monitor_requests')->where('bucket', now()->timestamp)->count());
        foreach ([1,2] as $days) {
            DB::table('monitor_requests')->insert(['route'=>'api/sample','method'=>'GET','bucket'=>now()->subDays($days)->timestamp,'hits'=>1]);
        }
        for ($i = 0; $i < 30; $i++) {
            $metrics->request(Request::create('/api/sample'), $i < 3 ? 404 : 200, 10);
        }
        $hourly = app(MonitoringRepository::class)->report('performance', ['interval'=>'hour']);
        $this->assertSame(3, $hourly['summary']['client_errors']);
        $this->assertSame(0, $hourly['summary']['server_errors']);
        $this->assertEquals(10, $hourly['summary']['error_percent']);
        $this->assertSame(now()->startOfHour()->timestamp, $hourly['trend']->first()['period']);
        foreach ([29,31] as $days) {
            DB::table('monitor_requests')->insert(['route'=>'api/expiry','method'=>'GET','bucket'=>now()->subDays($days)->timestamp,'hits'=>1]);
        }
        $this->travel(1)->minutes();
        $jobs = collect(app(\Illuminate\Console\Scheduling\Schedule::class)->events())
            ->filter(fn ($event) => str_starts_with((string) $event->description, 'monitor-'));
        $this->assertCount(2, $jobs);
        $before = DB::table('monitor_state')->value('heartbeat');
        try {
            foreach ($jobs as $job) {
                $this->assertTrue($job->withoutOverlapping && $job->mutex->create($job));
            }
            $this->artisan('schedule:run')->assertSuccessful();
            $this->assertSame($before, DB::table('monitor_state')->value('heartbeat'));
            $this->assertSame(2, DB::table('monitor_requests')->where('route','api/expiry')->count());
        } finally {
            foreach ($jobs as $job) {
                $job->mutex->forget($job);
            }
        }
        $this->artisan('schedule:run')->assertSuccessful();
        $this->assertSame(now()->timestamp, DB::table('monitor_state')->value('heartbeat'));
        $this->assertSame(1, DB::table('monitor_requests')->where('route','api/expiry')->count());
        $this->travel(121)->seconds();
        $this->assertSame('degraded', app(Health::class)->read()['scheduler']);
        $this->assertFalse(DB::table('monitor_alerts')->whereIn('category', ['failed_login','volume'])->whereNull('resolved_at')->exists());
    }
}
