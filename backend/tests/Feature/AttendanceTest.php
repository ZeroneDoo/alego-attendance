<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Division;
use App\Models\User;
use App\Services\ActivityLogService;
use Carbon\Carbon;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Symfony\Component\Process\Process;
use Tests\TestCase;

class AttendanceTest extends TestCase
{
    private const API = '/api/attendances';

    private const MINE = self::API.'/my-attendance';

    private User $owner;

    private Division $division;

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
        Storage::fake('local');
        Storage::fake('public');
        Carbon::setTestNow('2026-12-15 01:02:03');
        $this->division = Division::create(['name' => 'Test '.bin2hex(random_bytes(5))]);
        $this->owner = $this->account();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function account(string $role = 'employee', bool $active = true): User
    {
        $code = bin2hex(random_bytes(6));
        $user = User::create(['name' => 'Akun Uji', 'email' => $code.'@example.test',
            'password' => bin2hex(random_bytes(16)), 'role' => $role, 'is_active' => $active]);
        $user->employee()->create(['division_id' => $this->division->id, 'employee_code' => $code]);

        return $user;
    }

    private function input(): array
    {
        return ['photo' => UploadedFile::fake()->image('selfie.png', 320, 240),
            'latitude' => '-6.1234567', 'longitude' => '106.7890123'];
    }

    private function submit(string $kind = 'check-in', ?array $input = null)
    {
        return $this->post(self::API.'/'.$kind, $input ?? $this->input(), ['Accept' => 'application/json']);
    }

    public function test_address_is_cached_saved_for_both_actions_and_not_requested_on_reads(): void
    {
        Sanctum::actingAs($this->owner);
        config(['services.attendance_geocoding.url' => 'https://geo.test/reverse']);
        $address = 'Jalan Uji, '.str_repeat('Kecamatan ', 12).'Jakarta';
        $level = null;
        Http::fake(function () use (&$level, $address) {
            $level = DB::transactionLevel();

            return Http::response(['display_name' => $address]);
        });
        $id = $this->submit()->assertCreated()->assertJsonPath('data.check_in_address', $address)->json('data.id');
        $this->assertSame(0, $level);
        $this->submit('check-out')->assertOk()->assertJsonPath('data.check_out_address', $address);
        app('cache')->store('array')->flush();
        $this->getJson(self::MINE.'/'.$id)->assertOk()->assertJsonPath('data.check_in_address', $address)
            ->assertJsonPath('data.check_out_address', $address)->assertJsonPath('data.check_in_latitude', '-6.1234567');
        Http::assertSentCount(1);
        Http::assertSent(fn ($request) => $request->data() == [
            'lat' => '-6.1234567', 'lon' => '106.7890123', 'format' => 'jsonv2', 'accept-language' => 'id',
        ] && $request->hasHeader('User-Agent') && ! $request->hasHeader('Authorization'));
    }

    public function test_provider_failure_and_throttling_preserve_coordinates(): void
    {
        Sanctum::actingAs($this->owner);
        config(['services.attendance_geocoding.url' => 'https://geo.test/reverse']);
        Http::fake(['*' => Http::response([], 429)]);
        $this->submit()->assertCreated()->assertJsonPath('data.check_in_address', null)
            ->assertJsonPath('data.check_in_longitude', '106.7890123');
        $this->submit('check-out', ['longitude' => '0'] + $this->input())->assertOk()
            ->assertJsonPath('data.check_out_address', null)->assertJsonPath('data.check_out_longitude', '0.0000000');
        Http::assertSentCount(1);
    }

    public function test_geocoding_timeout_still_saves_private_photo_with_gps(): void
    {
        Sanctum::actingAs($this->owner);
        config(['services.attendance_geocoding.url' => 'https://geo.test/reverse']);
        $called = false;
        Http::fake(function () use (&$called) {
            $called = true;
            throw new ConnectionException('timeout');
        });
        $this->submit()->assertCreated()->assertJsonPath('data.check_in_address', null)
            ->assertJsonPath('data.check_in_latitude', '-6.1234567')->assertJsonPath('data.has_check_in_photo', true);
        $this->assertTrue($called);
    }

    public function test_transitions_use_server_identity_time_and_permanent_private_photos(): void
    {
        Sanctum::actingAs($this->owner);
        $this->getJson(self::MINE.'/today')->assertOk()->assertJsonPath('data.attendance', null);
        $response = $this->submit('check-in', $this->input() + ['employee_id' => 99999, 'date' => '2000-01-01',
            'check_in_at' => '2000-01-01', 'address' => 'ignored', 'watermark' => 'ignored']);
        $response->assertCreated()->assertJsonPath('data.employee_id', $this->owner->employee->id)
            ->assertJsonPath('data.attendance_date', '2026-12-15')
            ->assertJsonPath('data.check_in_at', '2026-12-15T01:02:03+07:00')
            ->assertJsonPath('data.check_in_address', null)->assertJsonMissingPath('data.check_in_photo')
            ->assertJsonPath('data.has_check_in_photo', true)->assertJsonPath('data.duration_seconds', null);
        $id = $response->json('data.id');
        $this->submit()->assertUnprocessable()->assertJsonValidationErrors('attendance');
        $this->getJson(self::MINE.'/today')->assertJsonPath('data.attendance.id', $id);
        $this->getJson(self::API."/$id/photos/check-out")->assertNotFound();
        Carbon::setTestNow('2026-12-15 00:01:00');
        $this->submit('check-out')->assertUnprocessable();
        Carbon::setTestNow('2026-12-15 23:02:03');
        $this->submit('check-out')->assertOk()->assertJsonPath('data.duration_seconds', 79200)
            ->assertJsonPath('data.status', 'completed')->assertJsonPath('data.has_check_out_photo', true);
        $this->submit('check-out')->assertUnprocessable();
        $this->assertCount(2, Storage::disk('local')->allFiles());
        $this->assertEmpty(Storage::disk('public')->allFiles());
        foreach (['check-in', 'check-out'] as $kind) {
            $photo = $this->get(self::API."/$id/photos/$kind")->assertOk()->assertHeader('Content-Type', 'image/jpeg');
            $this->assertStringContainsString('no-store', $photo->headers->get('Cache-Control'));
            $image = imagecreatefromstring($photo->streamedContent());
            $this->assertGreaterThan(240, imagesy($image));
            foreach ([266, 294, 322] as $line) {
                $pixels = 0;
                for ($y = $line - 19; $y <= $line; $y++) {
                    for ($x = 10; $x < 500; $x++) {
                        if ((imagecolorat($image, $x, $y) & 255) > 150) {
                            $pixels++;
                        }
                    }
                }
                $this->assertGreaterThan(50, $pixels);
            }
        }
        $this->assertSame(2, DB::table('activity_logs')->where('user_id', $this->owner->id)->count());
    }

    public function test_photo_and_coordinates_are_required_and_validated(): void
    {
        Sanctum::actingAs($this->owner);
        foreach (['check-in', 'check-out'] as $kind) {
            $this->submit($kind, [])->assertUnprocessable()->assertJsonValidationErrors(['photo', 'latitude', 'longitude']);
            $this->submit($kind, ['photo' => UploadedFile::fake()->createWithContent('fake.jpg', 'not an image'),
                'latitude' => -91, 'longitude' => 181])->assertUnprocessable()->assertJsonValidationErrors(['photo', 'latitude', 'longitude']);
        }
        foreach ([UploadedFile::fake()->image('wide.jpg', 4097, 10), UploadedFile::fake()->image('large.png')->size(5121)] as $image) {
            $this->submit('check-in', ['photo' => $image] + $this->input())->assertJsonValidationErrors('photo');
        }
        $this->submit('check-out')->assertUnprocessable()->assertJsonValidationErrors('attendance');
        $this->assertEmpty(Storage::disk('local')->allFiles());
    }

    public function test_roles_ownership_and_calendar_boundaries(): void
    {
        $this->get(self::API.'/1/photos/check-in', ['Accept' => 'image/jpeg'])->assertUnauthorized();
        $this->getJson(self::MINE)->assertUnauthorized();
        $this->submit()->assertUnauthorized();
        Sanctum::actingAs($this->account('employee', false));
        $this->submit()->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->getJson(self::API.'/monitoring')->assertForbidden();
        $id = $this->submit()->assertCreated()->json('data.id');
        $photo = self::API."/$id/photos/check-in";
        Carbon::setTestNow('2027-01-01 00:00:01');
        $this->submit()->assertCreated();
        $this->getJson(self::MINE.'/calendar?month=2026-12')->assertOk()
            ->assertJsonCount(1, 'data.attendances')->assertJsonPath('data.attendances.0.id', $id);
        $this->getJson(self::MINE.'/calendar?month=2026-13')->assertUnprocessable();
        $this->getJson(self::MINE.'?limit=1')->assertJsonPath('data.total', 2)->assertJsonCount(1, 'data.data');
        $this->getJson(self::MINE."/$id")->assertOk();
        Sanctum::actingAs($this->account());
        $this->getJson(self::MINE."/$id")->assertNotFound();
        $this->getJson(self::MINE.'?employee_id='.$this->owner->employee->id)->assertJsonPath('data.total', 0);
        $this->getJson($photo)->assertNotFound();
        Sanctum::actingAs($this->account('employee', false));
        $this->getJson($photo)->assertForbidden();
        foreach (['admin', 'super_admin'] as $role) {
            Sanctum::actingAs($this->account($role));
            $this->submit()->assertForbidden();
            $this->getJson(self::MINE)->assertForbidden();
            $this->getJson(self::API."/$id")->assertOk();
            $this->getJson($photo)->assertOk();
        }
    }

    public function test_webp_is_reencoded_and_location_bounds_are_inclusive(): void
    {
        Sanctum::actingAs($this->owner);
        $id = $this->submit('check-in', [
            'photo' => UploadedFile::fake()->image('selfie.webp', 360, 640),
            'latitude' => '-90', 'longitude' => '180',
        ])->assertCreated()->assertJsonPath('data.check_in_latitude', '-90.0000000')->json('data.id');
        $this->get(self::API."/$id/photos/check-in")->assertOk()->assertHeader('Content-Type', 'image/jpeg');
        $this->submit('check-out', [
            'photo' => UploadedFile::fake()->image('selfie.jpg'),
            'latitude' => '90', 'longitude' => '-180',
        ])->assertOk()->assertJsonPath('data.duration_seconds', 0);
    }

    public function test_admin_profiles_do_not_enter_record_list_or_summary_even_with_legacy_records(): void
    {
        $admin = $this->account('admin');
        $entry = $admin->employee->attendances()->create(['attendance_date' => today()->toDateString(), 'check_in_at' => now()]);
        Sanctum::actingAs($admin);
        $filter = '?account_status=all&division_id='.$this->division->id;
        $this->getJson(self::API.$filter)->assertOk()->assertJsonPath('data.total', 0);
        $this->getJson(self::API.'/monitoring'.$filter)->assertOk()
            ->assertJsonPath('data.employees.total', 1)->assertJsonPath('data.summary.0.checked_in', 0);
        $this->getJson(self::API.'/'.$entry->id)->assertNotFound();
    }

    public function test_weekly_monitoring_includes_missing_rows_and_counts_beyond_the_page(): void
    {
        $this->account();
        $this->account('employee', false);
        Sanctum::actingAs($this->owner);
        $this->submit()->assertCreated();
        $this->submit('check-out')->assertOk();
        $filter = 'division_id='.$this->division->id;
        foreach (['admin', 'super_admin'] as $role) {
            Sanctum::actingAs($this->account($role));
            $url = self::API.'/monitoring?'.$filter;
            $this->getJson($url.'&week_start=2026-12-14&per_page=1&page=2')->assertOk()
                ->assertJsonCount(7, 'data.summary')->assertJsonPath('data.summary.1.checked_in', 1)
                ->assertJsonPath('data.summary.1.checked_out', 1)->assertJsonPath('data.summary.1.no_check_in', 1)
                ->assertJsonPath('data.summary.0.no_check_in', 2)->assertJsonPath('data.employees.total', 2)
                ->assertJsonCount(0, 'data.employees.data.0.attendances');
            $this->getJson($url.'&account_status=all')->assertJsonPath('data.employees.total', 3);
            $this->getJson($url.'&employee_id='.$this->owner->employee->id)
                ->assertJsonPath('data.employees.total', 1)->assertJsonPath('data.employees.data.0.attendances.0.has_check_out_photo', true);
            $this->getJson(self::API.'?'.$filter.'&date=2026-12-14')->assertJsonPath('data.total', 0);
            $this->getJson(self::API.'?'.$filter.'&start_date=2026-12-14&end_date=2026-12-16')->assertJsonPath('data.total', 1);
            $this->getJson($url.'&date=2026-12-14&week_start=2026-12-15')->assertUnprocessable();
            $this->getJson($url.'&start_date=2026-12-16&end_date=2026-12-14')->assertUnprocessable();
        }
    }

    public function test_failed_audit_rolls_back_record_and_removes_only_new_file(): void
    {
        Sanctum::actingAs($this->owner);
        $id = $this->submit()->assertCreated()->json('data.id');
        $before = Storage::disk('local')->allFiles();
        $this->mock(ActivityLogService::class)->shouldReceive('record')->twice()->andThrow(new \RuntimeException('internal test failure'));
        $this->submit('check-out')->assertStatus(500)->assertDontSee('internal test failure');
        $this->assertNull(Attendance::findOrFail($id)->check_out_at);
        Carbon::setTestNow('2026-12-16');
        $this->submit()->assertStatus(500);
        $this->assertCount(1, $this->owner->attendances);
        $this->assertSame($before, Storage::disk('local')->allFiles());
    }

    public function test_legacy_photo_remains_readable_only_through_authorized_lookup_in_api(): void
    {
        Sanctum::actingAs($this->owner);
        $path = 'attendances/check-in/'.Str::uuid().'.png';
        Storage::disk('public')->put($path, $this->input()['photo']->get());
        $record = $this->owner->employee->attendances()->create([
            'attendance_date' => today(), 'check_in_at' => now(), 'check_in_photo' => $path,
        ]);
        $url = self::API.'/'.$record->id.'/photos/check-in';
        $this->get($url)->assertOk()->assertHeader('Content-Type', 'image/png');
        Storage::disk('public')->assertExists($path);
        $record->update(['check_in_photo' => '../outside.jpg']);
        $this->getJson($url)->assertNotFound();
    }

    public function test_query_boundaries_and_employee_without_profile(): void
    {
        Sanctum::actingAs($this->account('admin'));
        foreach (['per_page=101', 'week_start=bad', 'account_status=invalid', 'start_date=2025-01-01&end_date=2026-12-31'] as $query) {
            $this->getJson(self::API.'/monitoring?'.$query)->assertUnprocessable();
        }
        $user = User::create(['name' => 'Uji', 'email' => bin2hex(random_bytes(8)).'@example.test',
            'role' => 'employee', 'is_active' => true, 'password' => bin2hex(random_bytes(12))]);
        Sanctum::actingAs($user);
        $this->submit()->assertNotFound();
        $this->getJson(self::MINE.'/today')->assertNotFound();
        $this->assertEmpty(Storage::disk('local')->allFiles());
    }

    public function test_concurrent_http_requests_commit_only_one_transition_on_mysql(): void
    {
        if (! $this->mysql) {
            $this->markTestSkipped('Two independent MySQL 8 connections required.');
        }
        $this->assertStringStartsWith('8.', DB::selectOne('select version() as v')->v);
        $tokens = [$this->owner->createToken('first')->plainTextToken, $this->owner->createToken('second')->plainTextToken];
        $indexes = DB::select("SHOW INDEX FROM attendances WHERE Non_unique = 0");
        $this->assertTrue(collect($indexes)->groupBy('Key_name')->contains(
            fn ($index) => $index->sortBy('Seq_in_index')->pluck('Column_name')->all() === ['employee_id', 'attendance_date']
        ));
        foreach ([['check-out', 422], ['check-in', 201], ['check-out', 200]] as [$kind, $success]) {
            $barrier = sys_get_temp_dir().'/alego-'.bin2hex(random_bytes(10));
            mkdir($barrier);
            $workers = [];
            try {
                foreach ($tokens as $index => $token) {
                    $process = new Process([PHP_BINARY, base_path('tests/Support/attendance-worker.php'),
                        $kind, $index, $barrier, Storage::disk('local')->path('')],
                        base_path(), ['TEST_BEARER' => $token]);
                    $process->start();
                    $workers[] = $process;
                }
                $statuses = [];
                foreach ($workers as $process) {
                    $this->assertSame(0, $process->wait());
                    $statuses[] = (int) trim($process->getOutput());
                }
                $this->assertFileExists($barrier.'/0');
                $this->assertFileExists($barrier.'/1');
                sort($statuses);
                $this->assertSame([$success, 422], $statuses);
                $this->assertCount($success === 422 ? 0 : 1, Storage::disk('local')->allFiles('attendances/'.$kind));
                if ($success === 422) {
                    $this->assertFalse($this->owner->attendances()->exists());
                    $this->assertSame(0, DB::table('activity_logs')->where('user_id', $this->owner->id)->count());
                }
            } finally {
                foreach ($workers as $process) {
                    $process->stop();
                }
                foreach (['0', '1'] as $file) {
                    if (is_file($barrier.'/'.$file)) {
                        unlink($barrier.'/'.$file);
                    }
                }
                rmdir($barrier);
            }
        }
        $this->assertSame('completed', $this->owner->attendances()->sole()->status);
        $this->assertSame(2, DB::table('activity_logs')->where('user_id', $this->owner->id)->count());
    }

    public function test_master_crud_filters_activity_and_avatar_replacement(): void
    {
        Sanctum::actingAs($this->owner);
        $this->postJson('/api/divisions', [])->assertForbidden();
        $this->getJson('/api/employees')->assertForbidden();
        $admin = $this->account('admin');
        Sanctum::actingAs($admin);
        $name = 'QA'.bin2hex(random_bytes(5));
        $division = $this->postJson('/api/divisions', ['name' => $name])->assertCreated()->json('data.id');
        $this->getJson("/api/divisions/$division")->assertOk()->assertJsonPath('data.name', $name);
        $this->patchJson("/api/divisions/$division", ['name' => $name.'A'])->assertOk();
        $this->getJson("/api/divisions?per_page=1&search=$name")->assertOk()->assertJsonPath('data.total', 1);

        $created = $this->post('/api/employees', [
            'name' => $name, 'email' => $name.'@example.test', 'password' => bin2hex(random_bytes(16)),
            'role' => 'employee', 'division_id' => $division, 'avatar' => UploadedFile::fake()->image('a.jpg'),
        ], ['Accept' => 'application/json'])->assertCreated()->json('data');
        $id = $created['id'];
        $this->assertSame('EMP'.str_pad((string) $id, 4, '0', STR_PAD_LEFT), $created['employee_code']);
        $this->getJson("/api/employees/$id")->assertOk()->assertJsonPath('data.division.name', $name.'A');
        Storage::disk('public')->assertExists($created['avatar']);
        $updated = $this->post("/api/employees/$id", [
            '_method' => 'PUT', 'is_active' => '0', 'avatar' => UploadedFile::fake()->image('b.png'),
        ], ['Accept' => 'application/json'])->assertOk()->json('data');
        Storage::disk('public')->assertMissing($created['avatar']);
        Storage::disk('public')->assertExists($updated['avatar']);
        $this->getJson("/api/employees?role=employee&division_id=$division&status=inactive&search=$name&per_page=1")
            ->assertOk()->assertJsonPath('data.total', 1)->assertJsonPath('data.data.0.id', $id);
        $this->deleteJson("/api/employees/$id")->assertOk();
        $this->assertDatabaseMissing('employees', ['id' => $id]);
        $this->deleteJson("/api/divisions/$division")->assertOk();
        $this->assertDatabaseMissing('divisions', ['id' => $division]);
        $this->assertGreaterThanOrEqual(6, DB::table('activity_logs')->where('user_id', $admin->id)->count());
    }

    public function test_revocation_deactivation_and_invalid_bearer(): void
    {
        $this->postJson('/api/auth/login', [
            'email' => $this->owner->email, 'password' => bin2hex(random_bytes(12)),
        ])->assertUnauthorized();
        $this->withToken('invalid')->getJson(self::MINE)->assertUnauthorized();
        $token = $this->owner->createToken('qa');
        $this->withToken($token->plainTextToken)->getJson(self::MINE)->assertOk();
        $this->owner->update(['is_active' => false]);
        auth()->forgetGuards();
        $this->getJson(self::MINE)->assertForbidden();
        $token->accessToken->delete();
        auth()->forgetGuards();
        $this->getJson(self::MINE)->assertUnauthorized();
    }

    public function test_image_content_is_decoded_and_stored_under_a_server_name(): void
    {
        Sanctum::actingAs($this->owner);
        $jpeg = UploadedFile::fake()->image('a.jpg', 128, 128)->get();
        foreach ([
            UploadedFile::fake()->image('a.gif'),
            UploadedFile::fake()->createWithContent('a.png', substr($jpeg, 0, 80)),
            UploadedFile::fake()->createWithContent('a.jpg', 'GIF89a'),
        ] as $file) {
            $this->submit('check-in', ['photo' => $file] + $this->input())->assertUnprocessable()->assertJsonValidationErrors('photo');
        }
        $file = UploadedFile::fake()->createWithContent('../../client.png', $jpeg)->mimeType('image/png');
        $result = $this->submit('check-in', ['photo' => $file, 'user_id' => 999, 'status' => 'completed',
            'attendance_date' => '1999-12-31', 'check_out_at' => '1999-12-31'] + $this->input());
        $id = $result->assertCreated()->assertJsonPath('data.status', 'checked_in')
            ->assertJsonPath('data.employee_id', $this->owner->employee->id)
            ->assertJsonPath('data.check_out_at', null)
            ->assertJsonPath('data.attendance_date', '2026-12-15')->json('data.id');
        $path = Attendance::findOrFail($id)->check_in_photo;
        $this->assertMatchesRegularExpression('~^attendances/check-in/[a-f0-9-]{36}\.jpg$~', $path);
        Storage::disk('public')->assertMissing($path);
        Storage::disk('local')->delete($path);
        $this->getJson(self::API."/$id/photos/check-in")->assertNotFound()->assertDontSee($path);
        $this->getJson(self::API."/$id/photos/other")->assertNotFound();
    }

    public function test_authentication_and_master_data_regression(): void
    {
        $admin = $this->account('admin');
        $password = bin2hex(random_bytes(12));
        $admin->update(['password' => $password]);
        $token = $this->postJson('/api/auth/login', ['email' => $admin->email, 'password' => $password])->assertOk()->json('data.token');
        $this->withToken($token)->getJson('/api/auth/me')->assertOk()->assertJsonPath('data.id', $admin->id);
        $this->getJson('/api/employees')->assertOk();
        $this->getJson('/api/divisions')->assertOk();
        $this->postJson('/api/auth/logout')->assertOk();
        $this->assertEmpty($admin->tokens()->get());
    }
}
