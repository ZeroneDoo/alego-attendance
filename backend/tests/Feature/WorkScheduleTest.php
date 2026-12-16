<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Division;
use App\Models\User;
use App\Models\WorkSchedule;
use Carbon\Carbon;
use Database\Seeders\WorkScheduleSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class WorkScheduleTest extends TestCase
{
    private const API = '/api/work-schedule';

    private const DEFAULTS = ['start_time' => '09:00', 'end_time' => '16:00'];

    private const HOURS = ['start_time' => '12:00', 'end_time' => '13:00'];

    private const ROLES = ['super_admin', 'admin', 'employee'];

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
        DB::beginTransaction();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        if (isset($this->app) && DB::transactionLevel() > 0) {
            DB::rollBack();
        }
        parent::tearDown();
    }

    private function login(string $role = 'super_admin', bool $active = true): User
    {
        $user = User::create(['name' => 'QA', 'email' => bin2hex(random_bytes(6)).'@example.test',
            'password' => bin2hex(random_bytes(16)), 'role' => $role, 'is_active' => $active]);
        Sanctum::actingAs($user);

        return $user;
    }

    public function test_active_roles_read_defaults_and_only_super_admin_can_write(): void
    {
        foreach (self::ROLES as $role) {
            $this->login($role);
            $this->getJson(self::API)->assertOk()->assertExactJson(['success' => true, 'message' => 'Jadwal kerja.',
                'data' => self::DEFAULTS + ['id' => 1, 'timezone' => 'Asia/Jakarta']]);
            if ($role !== 'super_admin') {
                $this->putJson(self::API, self::HOURS)->assertForbidden();
            }
        }
        $this->assertSame(self::DEFAULTS, WorkSchedule::sole()->hours());
    }

    public function test_guests_and_inactive_accounts_are_denied(): void
    {
        $this->get(self::API)->assertUnauthorized()->assertJsonPath('success', false);
        $this->putJson(self::API, self::HOURS)->assertUnauthorized();
        foreach (self::ROLES as $role) {
            $this->login($role, false);
            $this->getJson(self::API)->assertForbidden();
            $this->putJson(self::API, self::HOURS)->assertForbidden();
        }
    }

    public function test_no_create_delete_patch_or_id_route(): void
    {
        $this->login();
        $this->postJson(self::API)->assertStatus(405);
        $this->deleteJson(self::API)->assertStatus(405);
        $this->patchJson(self::API)->assertStatus(405);
        $this->getJson(self::API.'/1')->assertNotFound();
    }

    public function test_update_protects_metadata_survives_seeding_and_logs_only_actual_changes(): void
    {
        $actor = $this->login();
        $original = WorkSchedule::sole();
        $this->putJson(self::API, self::HOURS + ['id' => 2, 'timezone' => 'UTC',
            'updated_at' => '2001-01-01', 'created_at' => '2001-01-01'])->assertOk()
            ->assertJsonPath('data.id', 1)->assertJsonPath('data.timezone', 'Asia/Jakarta')
            ->assertJsonPath('data.start_time', '12:00')->assertJsonPath('data.end_time', '13:00');
        $saved = WorkSchedule::sole();
        $this->assertEquals($original->created_at, $saved->created_at);
        $this->assertTrue($saved->updated_at->year > 2001);
        Carbon::setTestNow(now()->addMinute());
        $this->putJson(self::API, array_reverse(self::HOURS))->assertOk();
        $this->seed(WorkScheduleSeeder::class);
        $this->seed(WorkScheduleSeeder::class);
        $this->assertEquals($saved->getAttributes(), WorkSchedule::sole()->getAttributes());
        $this->getJson(self::API)->assertOk()->assertJson(['data' => self::HOURS]);
        $log = ActivityLog::where('subject_type', WorkSchedule::class)->sole();
        $this->assertSame('work_schedule.updated', $log->event);
        $this->assertEquals($actor->id, $log->user_id);
        $this->assertEquals(1, $log->subject_id);
        $this->assertEquals(['old' => self::DEFAULTS, 'new' => self::HOURS], $log->properties['changes']);
    }

    public function test_database_prevents_duplicate_and_alternative_rows(): void
    {
        foreach ([1, 2] as $id) {
            try {
                DB::table('work_schedules')->insert(['id' => $id]);
                $this->fail('Unexpected schedule row');
            } catch (QueryException $error) {
                $this->assertContains($error->errorInfo[1], [19, 1062, 3819]);
            }
        }
        $this->assertSame(1, WorkSchedule::count());
    }

    public function test_requires_two_strict_same_day_times(): void
    {
        $this->login();
        foreach ([['start_time', null], ['end_time', null], ['start_time', '9:00'], ['end_time', '24:00'],
            ['start_time', ['09:00']], ['end_time', 123], ['end_time', '16:00:00'], ['start_time', '08:60'],
            ['end_time', '09:00'], ['end_time', '01:00']] as [$field, $value]) {
            $payload = self::DEFAULTS;
            $payload[$field] = $value;
            $this->putJson(self::API, array_filter($payload))->assertUnprocessable()
                ->assertJsonPath('success', false)->assertJsonStructure(['data' => [$field]]);
        }
        $this->assertSame(self::DEFAULTS, WorkSchedule::sole()->hours());
        $this->putJson(self::API, ['start_time' => '00:00', 'end_time' => '23:59'])->assertOk();
    }

    public function test_audit_exception_rolls_back_both_writes(): void
    {
        $this->login();
        $inserted = false;
        ActivityLog::created(function () use (&$inserted) {
            $inserted = true;
            throw new \RuntimeException('private audit error');
        });
        $this->putJson(self::API, self::HOURS)->assertStatus(500)->assertDontSee('private audit error');
        $this->assertTrue($inserted);
        $this->assertSame(self::DEFAULTS, WorkSchedule::sole()->hours());
        $this->assertDatabaseMissing('activity_logs', ['event' => 'work_schedule.updated']);
    }

    public function test_attendance_remains_available_outside_updated_hours(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        Carbon::setTestNow('2026-12-16 01:00:00');
        $this->login();
        $this->putJson(self::API, self::HOURS)->assertOk();
        $code = bin2hex(random_bytes(6));
        $this->login('employee')->employee()->create(['division_id' => Division::create(['name' => $code])->id, 'employee_code' => $code]);
        foreach (['check-in' => 201, 'check-out' => 200] as $action => $status) {
            $this->post('/api/attendances/'.$action, ['latitude' => '0', 'longitude' => '0',
                'photo' => UploadedFile::fake()->image('selfie.png', 320, 240)], ['Accept' => 'application/json'])->assertStatus($status);
        }
    }
}
