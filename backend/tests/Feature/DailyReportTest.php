<?php

namespace Tests\Feature;

use App\Interfaces\WorkScheduleRepositoryInterface;
use App\Models\ActivityLog;
use App\Models\Attendance;
use App\Models\DailyReport;
use App\Models\Division;
use App\Models\User;
use App\Services\DailySchedule;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Symfony\Component\Process\Process;
use Tests\TestCase;

class DailyReportTest extends TestCase
{
    const M = '/api/my/daily-reports';

    const A = '/api/daily-reports';

    const F = ['title' => 'QA', 'description' => 'sensitive body'];

    private User $owner;

    private Division $division;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertTrue(app()->environment('testing'));
        if (getenv('ALEGO_TEST_MYSQL') === '1') {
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
            $this->assertSame('', DB::selectOne('PRAGMA database_list')->file);
        }
        $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();

        Carbon::setTestNow('2031-01-09 07:00:00');
        if ($this->name() !== 'test_mysql_races') {
            DB::beginTransaction();
        }
        $this->division = Division::create(['name' => bin2hex(random_bytes(6))]);
        $this->owner = $this->account();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        if (isset($this->app) && DB::transactionLevel() > 0) {
            DB::rollBack();
        }
        parent::tearDown();
    }

    private function account($role = 'employee', $active = true): User
    {
        $code = bin2hex(random_bytes(6));
        $u = User::create(['name' => 'QA', 'email' => $code.'@example.test', 'password' => bin2hex(random_bytes(10)), 'role' => $role, 'is_active' => $active]);
        $u->employee()->create(['employee_code' => $code, 'division_id' => $this->division->id]);

        return $u;
    }

    private function attend(?User $u = null, string $date = '2031-01-09'): void
    {
        Attendance::create(['employee_id' => ($u ?? $this->owner)->employee->id, 'attendance_date' => $date, 'check_in_at' => "$date 06:00:00", 'check_out_at' => "$date 06:30:00", 'status' => 'completed']);
    }

    private function submit(): int
    {
        $this->attend();
        Sanctum::actingAs($this->owner);

        return $this->postJson(self::M, self::F + ['employee_id' => 999, 'report_date' => '2000-01-01', 'deadline_at_submission' => '2000-01-01', 'submitted_at' => '2000-01-01'])->assertCreated()->assertJsonPath('data.employee_id', $this->owner->employee->id)->assertJsonPath('data.report_date', '2031-01-09')->assertJsonPath('data.submitted_at', '2031-01-09T07:00:00+07:00')->json('data.id');
    }

    private function schedule($end): void
    {
        Sanctum::actingAs($this->account('super_admin'));
        $this->putJson('/api/work-schedule', ['start_time' => '09:00', 'end_time' => $end])->assertOk();
        Sanctum::actingAs($this->owner);
    }

    public function test_submission_edit_and_schedule_boundaries(): void
    {
        Sanctum::actingAs($this->owner);
        $this->getJson(self::M.'/today')->assertJsonPath('data.status', 'not_checked_in');
        $this->postJson(self::M, self::F)->assertUnprocessable();
        $id = $this->submit();
        $this->postJson(self::M, self::F)->assertUnprocessable();
        $this->getJson(self::M.'?per_page=1')->assertJsonPath('data.total', 1);
        $this->getJson(self::M.'/today')->assertJsonPath('data.can_edit', true)->assertJsonPath('data.can_submit', false);
        Carbon::setTestNow('2031-01-09 16:00:00');
        $this->putJson(self::M.'/'.$id, self::F)->assertUnprocessable();
        $this->schedule('17:00');
        $edit = ['title' => 'Edit'] + self::F;
        $this->putJson(self::M.'/'.$id, $edit)->assertOk()->assertJsonPath('data.submitted_at', '2031-01-09T07:00:00+07:00')->assertJsonPath('data.deadline_at_submission', '2031-01-09T16:00:00+07:00');
        $this->putJson(self::M.'/'.$id, $edit)->assertOk();
        $this->schedule('15:00');
        $this->getJson(self::M.'/today')->assertJsonPath('data.status', 'submitted')->assertJsonPath('data.can_edit', false);
        $this->assertSame(1, ActivityLog::where('event', 'daily_report.updated')->count());
        $this->assertStringNotContainsString('sensitive body', ActivityLog::where('event', 'daily_report.created')->get()->toJson());
        Carbon::setTestNow('2031-01-10 00:00:00');
        $this->getJson(self::M.'/today')->assertJsonPath('data.date', '2031-01-10')->assertJsonPath('data.report', null);
        $this->putJson(self::M.'/'.$id, self::F)->assertUnprocessable();
        $this->deleteJson(self::M.'/'.$id)->assertStatus(405);
    }

    public function test_pending_missed_reopened_and_historical_monitoring(): void
    {
        $this->attend();
        $this->attend(null, '2031-01-08');
        $this->account();
        $this->account('employee', false);
        $admin = $this->account('admin');
        Sanctum::actingAs($this->owner);
        Carbon::setTestNow('2031-01-09 15:59:59');
        $this->getJson(self::M.'/today')->assertJsonPath('data.status', 'pending')->assertJsonPath('data.can_submit', true);
        Carbon::setTestNow('2031-01-09 16:00:00');
        $this->postJson(self::M, self::F)->assertUnprocessable();
        $this->getJson(self::M.'/today')->assertJsonPath('data.status', 'missed');
        $this->schedule('17:00');
        $this->getJson(self::M.'/today')->assertJsonPath('data.can_submit', true);
        Carbon::setTestNow('2031-01-10 00:00:00');
        $this->schedule('14:00');
        Sanctum::actingAs($admin);
        $m = self::A.'/monitoring?division_id='.$this->division->id.'&per_page=1';
        $this->getJson($m.'&date=2031-01-09')->assertOk()->assertJsonPath('data.deadline_at', '2031-01-09T17:00:00+07:00')->assertJsonPath('data.summary.missed', 1)->assertJsonPath('data.summary.not_checked_in', 1)->assertJsonPath('data.employees.total', 2)->assertJsonCount(1, 'data.employees.data');
        $this->getJson($m.'&date=2031-01-08&status=unknown')->assertJsonPath('data.summary.unknown', 1)->assertJsonPath('data.employees.total', 1)->assertJsonPath('data.deadline_at', null);
        $this->getJson($m.'&account_status=all')->assertJsonPath('data.employees.total', 3);
        $this->getJson($m.'&date=2031-01-11')->assertUnprocessable();
    }

    public function test_authorization_validation_and_ownership(): void
    {
        $this->get(self::M.'/today')->assertUnauthorized();
        $this->getJson(self::A.'/1/notes')->assertUnauthorized();
        $token = $this->owner->createToken('test');
        $token->accessToken->delete();
        $this->withToken($token->plainTextToken)->getJson(self::M)->assertUnauthorized();
        Sanctum::actingAs($this->account('admin', false));
        $this->postJson(self::A.'/1/notes', ['note' => 'x'])->assertForbidden();
        Sanctum::actingAs($this->account('employee', false));
        $this->getJson(self::M)->assertForbidden();
        Sanctum::actingAs($this->owner);
        foreach ([[], ['title' => ' '], ['title' => str_repeat('X', 256)], ['description' => str_repeat('X', 10001)], ['description' => []]] as $bad) {
            $this->postJson(self::M, $bad ? $bad + self::F : [])->assertUnprocessable();
        }
        $id = $this->submit();
        Sanctum::actingAs($this->account());
        $this->getJson(self::M.'/'.$id)->assertNotFound();
        $this->getJson(self::M.'/'.$id.'/notes')->assertNotFound();
        $this->putJson(self::M.'/'.$id, self::F)->assertNotFound();
        $this->getJson(self::A)->assertForbidden();
        Sanctum::actingAs($this->account('admin'));
        $this->postJson(self::M, self::F)->assertForbidden();
        $this->getJson(self::A.'?employee_id='.$this->owner->employee->id)->assertJsonPath('data.total', 1);
        $this->getJson(self::A.'/'.$id)->assertJsonPath('data.title', 'QA');
        $this->getJson(self::A.'/monitoring?employee_id='.$this->owner->employee->id)->assertJsonPath('data.summary.submitted', 1);
    }

    public function test_historical_notes_author_and_parent_ownership(): void
    {
        $id = $this->submit();
        $before = DailyReport::findOrFail($id)->getAttributes();
        $path = self::A.'/'.$id.'/notes';
        $this->postJson($path, ['note' => 'x'])->assertForbidden();
        Carbon::setTestNow('2031-01-10 19:00:00');
        $admin = $this->account('admin');
        Sanctum::actingAs($admin);
        foreach ([' ', str_repeat('X', 5001)] as $bad) {
            $this->postJson($path, ['note' => $bad])->assertUnprocessable();
        }
        $n = $this->postJson($path, ['note' => 'private feedback', 'user_id' => 999])->assertCreated()->assertJsonPath('data.author.id', $admin->id)->json('data.id');
        Sanctum::actingAs($this->account('super_admin'));
        $this->postJson($path, ['note' => 'two'])->assertCreated()->assertJsonPath('data.author.role', 'super_admin');
        $this->putJson("$path/$n", ['note' => 'bad'])->assertForbidden();
        $this->deleteJson("$path/$n")->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->getJson(self::M.'/'.$id.'/notes?per_page=1')->assertJsonPath('data.total', 2)->assertJsonPath('data.data.0.id', $n);
        $this->deleteJson("$path/$n")->assertForbidden();
        $this->getJson(self::M.'/'.$id)->assertJsonPath('data.deadline_at_submission', '2031-01-09T16:00:00+07:00');
        Sanctum::actingAs($admin);
        $this->putJson("$path/$n", ['note' => 'updated'])->assertOk();
        $this->putJson("$path/$n", ['note' => 'updated'])->assertOk();
        $this->deleteJson(self::A.'/'.($id + 1).'/notes/'.$n)->assertNotFound();
        $this->deleteJson("$path/$n")->assertOk();
        $this->getJson($path)->assertJsonPath('data.total', 1);
        $this->assertSame($before, DailyReport::findOrFail($id)->getAttributes());
        $logs = ActivityLog::where('event', 'like', 'daily_report_note.%')->get();
        $this->assertCount(4, $logs);
        $this->assertStringNotContainsString('private feedback', $logs->toJson());
    }

    public function test_failed_audit_rolls_back_reports_and_notes(): void
    {
        $id = $this->submit();
        ActivityLog::created(function () {
            throw new \RuntimeException('audit');
        });
        $this->putJson(self::M.'/'.$id, ['title' => 'reject'] + self::F)->assertStatus(500);
        $this->assertDatabaseHas('daily_reports', ['id' => $id, 'title' => 'QA']);
        Sanctum::actingAs($this->account('admin'));
        $this->postJson(self::A.'/'.$id.'/notes', ['note' => 'reject'])->assertStatus(500);
        $this->assertDatabaseMissing('daily_report_notes', ['daily_report_id' => $id]);
        $this->assertDatabaseMissing('activity_logs', ['event' => 'daily_report_note.created']);
    }

    public function test_check_in_alone_preserves_deadline_and_audit_failure_reverts_schedule(): void
    {
        Storage::fake('local');
        config(['services.attendance_geocoding.url' => null]);
        Sanctum::actingAs($this->owner);
        $this->post('/api/attendances/check-in', ['photo' => UploadedFile::fake()->image('qa.jpg', 320, 240), 'latitude' => '0', 'longitude' => '0'], ['Accept' => 'application/json'])->assertCreated();
        $this->assertDatabaseHas('daily_schedule_snapshots', ['schedule_date' => '2031-01-09', 'end_time' => '16:00:00']);
        Sanctum::actingAs($this->account('super_admin'));
        ActivityLog::created(function () {
            throw new \RuntimeException('audit');
        });
        $this->putJson('/api/work-schedule', ['start_time' => '08:00', 'end_time' => '12:00'])->assertStatus(500);
        Carbon::setTestNow('2031-01-10 00:00:00');
        $this->getJson(self::A.'/monitoring?date=2031-01-09&employee_id='.$this->owner->employee->id)
            ->assertJsonPath('data.deadline_at', '2031-01-09T16:00:00+07:00')->assertJsonPath('data.summary.missed', 1);
    }

    public function test_nested_note_must_belong_to_report_and_failed_delete_is_rolled_back(): void
    {
        $id = $this->submit();
        $this->owner = $this->account();
        $other = $this->submit();
        Sanctum::actingAs($this->account('admin'));
        $path = self::A.'/'.$id.'/notes';
        $note = $this->postJson($path, ['note' => 'keep'])->assertCreated()->json('data.id');
        $this->deleteJson(self::A.'/'.$other.'/notes/'.$note)->assertNotFound();
        ActivityLog::created(function () {
            throw new \RuntimeException('audit');
        });
        $this->deleteJson($path.'/'.$note)->assertStatus(500);
        $this->assertDatabaseHas('daily_report_notes', ['id' => $note, 'note' => 'keep']);
    }

    public function test_mysql_races(): void
    {
        if (getenv('ALEGO_TEST_MYSQL') !== '1') {
            $this->markTestSkipped('Independent MySQL connections only');
        }
        $this->attend();
        $this->race([201, 422]);
        $this->assertSame(1, DailyReport::where('employee_id', $this->owner->employee->id)->count());
        $this->owner = $this->account();
        $this->attend();
        $original = app(WorkScheduleRepositoryInterface::class)->get()->hours();
        try {
            $this->race([422], true);
            $this->assertFalse(DailyReport::where('employee_id', $this->owner->employee->id)->exists());
        } finally {
            DB::transaction(fn () => $this->setFixtureHours($original));
        }
    }

    private function setFixtureHours(array $hours): void
    {
        $repo = app(WorkScheduleRepositoryInterface::class);
        $schedule = $repo->get(forUpdate: true);
        $repo->update($schedule, $hours);
        app(DailySchedule::class)->capture($schedule);
    }

    private function race(array $expected, bool $shorten = false): void
    {
        $workers = [];
        foreach ($expected as $i => $status) {
            $workers[] = new Process([PHP_BINARY, base_path('tests/Support/report-worker.php')], base_path(), ['TEST_BEARER' => $this->owner->createToken("qa$i")->plainTextToken]);
        }
        DB::beginTransaction();
        try {
            DB::table('work_schedules')->where('id', 1)->lockForUpdate()->first();
            foreach ($workers as $worker) {
                $worker->start();
            }
            foreach ($workers as $worker) {
                $this->assertTrue($worker->waitUntil(fn ($type, $out) => str_contains($out, 'ready')));
            }
            if ($shorten) {
                $this->setFixtureHours(['start_time' => '09:00', 'end_time' => '14:00']);
            }
            DB::commit();
            $actual = [];
            foreach ($workers as $worker) {
                $this->assertSame(0, $worker->wait());
                $actual[] = (int) substr(trim($worker->getOutput()), -3);
            }
            sort($actual);
            $this->assertSame($expected, $actual);
        } finally {
            if (DB::transactionLevel()) {
                DB::rollBack();
            }
            foreach ($workers as $worker) {
                $worker->stop();
            }
        }
    }
}
