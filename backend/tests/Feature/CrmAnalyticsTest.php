<?php

namespace Tests\Feature;

use App\Models\Division;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CrmAnalyticsTest extends TestCase
{
    private const API = '/api/crm/analytics/';

    private User $admin;

    private array $staff;

    private int $target;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertTrue(app()->environment('testing'));
        config(['database.default' => 'sqlite', 'database.connections.sqlite.database' => ':memory:', 'database.connections.sqlite.url' => null, 'cache.default' => 'array', 'monitoring.enabled' => false]);
        DB::purge('sqlite');
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
        $this->travelTo(now('Asia/Jakarta')->setDate(2026, 12, 28)->startOfDay());
        $this->admin = $this->account('admin');
        $this->staff = [$this->account('employee'), $this->account('employee'), $this->account('employee')];
    }

    private function account(string $role): User
    {
        $code = uniqid('QA');
        $actor = User::create(['role' => $role, 'name' => $code, 'email' => $code.'@example.test', 'is_active' => true, 'password' => null]);
        if ($role === 'employee') {
            $actor->employee()->create(['employee_code' => $code, 'position' => 'Staff', 'join_date' => '2026-01-01',
                'division_id' => Division::create(['name' => $code])->id]);
        }

        return $actor;
    }

    private function makeTarget(): int
    {
        Sanctum::actingAs($this->admin);

        return $this->postJson('/api/targets', ['title' => 'Test', 'employee_ids' => array_map(fn ($u) => $u->employee->id, $this->staff),
            'start_date' => '2026-01-01', 'end_date' => '2026-12-31'])->assertCreated()->json('data.id');
    }

    private function task(string $status = 'todo', array $extra = [], array $people = []): int
    {
        $id = DB::table('tasks')->insertGetId($extra + ['status' => $status, 'target_id' => $this->target, 'code' => uniqid('T'), 'title' => 'Task',
            'created_by' => $this->admin->id, 'position' => 1024, 'due_date' => '2026-12-27', 'completed_at' => $status === 'completed' ? now() : null]);
        foreach ($people as $actor) {
            DB::table('task_assignees')->insert(['task_id' => $id, 'target_id' => $this->target, 'employee_id' => $actor->employee->id, 'assigned_by' => $this->admin->id, 'assigned_at' => now()]);
        }
        if ($status === 'completed') {
            $this->event(['task_id' => $id]);
        }

        return $id;
    }

    private function event(array $fields = []): void
    {
        DB::table('activities')->insert($fields + ['target_id' => $this->target, 'created_by' => $this->staff[0]->id, 'title' => 'QA', 'description' => 'PRIVATE', 'type' => 'visit', 'activity_date' => '2026-12-28']);
    }

    public function test_scope_and_roles(): void
    {
        $this->getJson(self::API.'overview')->assertUnauthorized();
        $this->target = $this->makeTarget();
        $this->task('todo', [], [$this->staff[1]]);
        $this->event();
        $this->event(['created_by' => $this->staff[1]->id]);
        Sanctum::actingAs($this->staff[0]);
        $this->getJson(self::API.'overview')->assertOk()->assertJsonPath('data.tasks.total', 0)
            ->assertJsonPath('data.tasks.completion_percentage', null)->assertJsonPath('data.activities', 1)->assertJsonMissingPath('data.active_customers');
        foreach (['employee_id='.$this->staff[1]->employee->id, 'division_id='.$this->staff[1]->employee->division_id] as $query) {
            $this->getJson(self::API.'overview?'.$query)->assertForbidden();
        }
        foreach (['productivity', 'customers'] as $section) {
            $this->getJson(self::API.$section)->assertForbidden();
        }
        Sanctum::actingAs($this->account('employee'));
        $this->getJson(self::API.'targets?target_id='.$this->target)->assertNotFound();
        $this->getJson(self::API.'activities')->assertJsonPath('data.records.total', 0);
        Sanctum::actingAs($this->account('operator'));
        foreach (['overview', 'trends', 'targets', 'upcoming', 'activities', 'productivity', 'customers'] as $section) {
            $this->getJson(self::API.$section)->assertForbidden();
        }
        Sanctum::actingAs($this->account('super_admin'));
        $this->getJson(self::API.'overview')->assertOk()->assertJsonPath('data.tasks.total', 1);
        $this->getJson(self::API.'productivity')->assertOk();
    }

    public function test_periods_deadlines_and_history(): void
    {
        $this->target = $this->makeTarget();
        $this->task('completed', ['completed_at' => '2026-12-27 23:59:59']);
        $this->task('completed', ['completed_at' => '2026-12-28 00:00:00']);
        $this->task('completed', ['completed_at' => '2026-12-29 00:00:00']);
        $this->task('completed', ['completed_at' => null, 'updated_at' => now()]);
        foreach (['2026-12-27', '2026-12-28', '2026-12-31', '2027-01-01'] as $due) {
            $this->task('todo', ['due_date' => $due]);
            $this->event(['follow_up_date' => $due]);
        }
        foreach (['tasks' => 2, 'targets' => 1, 'overdue_tasks' => 1, 'follow_ups' => 2, 'overdue_follow_ups' => 1] as $kind => $total) {
            $this->getJson(self::API.'upcoming?kind='.$kind)->assertOk()->assertJsonPath('data.records.total', $total);
        }
        $this->getJson(self::API.'trends?period=today')->assertOk()->assertJsonPath('data.today', '2026-12-28')
            ->assertJsonPath('data.buckets.0.completed', 1)->assertJsonPath('data.buckets.0.activities', 8);
        $this->getJson(self::API.'trends?period=last_7_days')->assertJsonCount(7, 'data.buckets')
            ->assertJsonPath('data.buckets.0.activities', 0)->assertJsonPath('data.buckets.5.completed', 1);
        $this->getJson(self::API.'trends?period=this_year')->assertJsonCount(12, 'data.buckets')->assertJsonPath('data.buckets.11.completed', 3);
        $this->getJson(self::API.'trends?period=custom&start_date=2026-12-01&end_date=2027-01-10')->assertJsonPath('data.bucket', 'week')
            ->assertJsonPath('data.buckets.3.completed', 2);
        $this->getJson(self::API.'trends?period=last_month')->assertJsonPath('data.end_date', '2026-11-30');
        $this->getJson(self::API.'trends?period=last_30_days')->assertJsonCount(30, 'data.buckets');
        foreach (['', '&start_date=2026-02-30&end_date=2026-05-01', '&start_date=2026-03-01&end_date=2026-02-01'] as $range) {
            $this->getJson(self::API.'trends?period=custom'.$range)->assertUnprocessable();
        }
        DB::table('targets')->where('id', $this->target)->update(['archived_at' => now()]);
        $this->getJson(self::API.'overview')->assertJsonPath('data.active_targets', 0)->assertJsonPath('data.tasks.total', 0)
            ->assertJsonPath('data.pending_follow_ups', 0)->assertJsonPath('data.activities', 8);
        $this->getJson(self::API.'activities')->assertJsonPath('data.records.total', 8)->assertDontSee('PRIVATE');
        Sanctum::actingAs($this->staff[0]);
        $this->getJson(self::API.'activities')->assertJsonPath('data.records.total', 8);
    }

    public function test_customer_distribution_and_profile_exclusion(): void
    {
        $this->target = $this->makeTarget();
        $other = $this->makeTarget();
        $categoryId = DB::table('target_categories')->insertGetId(['name' => 'Category', 'name_key' => 'category', 'color' => '#123456', 'icon' => 'Star']);
        DB::table('targets')->where('id', $this->target)->update(['category_id' => $categoryId]);
        $this->event(['created_by' => $this->staff[2]->id]);
        $this->getJson(self::API.'overview?target_category_id='.$categoryId)->assertJsonPath('data.active_targets', 1)
            ->assertJsonPath('data.activities', 1);
        $this->getJson(self::API.'overview?target_id='.$other)->assertJsonPath('data.activities', 0);
        $this->getJson(self::API.'productivity?sort=name&direction=asc')->assertOk();
        $category = DB::table('customer_categories')->insertGetId(['name' => 'Test', 'name_key' => 'test']);
        $customer = DB::table('customers')->insertGetId(['code' => 'C1', 'name' => 'Test', 'name_key' => 'test', 'category_id' => $category,
            'status' => 'active', 'created_by' => $this->admin->id]);
        DB::table('targets')->whereIn('id', [$this->target, $other])->update(['customer_id' => $customer]);
        $this->getJson(self::API.'customers?employee_id='.$this->staff[0]->employee->id)->assertOk()->assertJsonPath('data.categories.0.total', 1);
        DB::table('customers')->where('id', $customer)->update(['archived_at' => now()]);
        DB::table('employees')->where('user_id', $this->staff[2]->id)->update(['archived_at' => now()]);
        DB::table('employees')->where('user_id', $this->staff[1]->id)->update(['position' => '']);
        $this->getJson(self::API.'overview')->assertJsonPath('data.active_customers', 0);
        $this->getJson(self::API.'activities?employee_id='.$this->staff[2]->employee->id)->assertJsonPath('data.records.total', 1);
        $this->getJson(self::API.'productivity?target_id='.$this->target)->assertJsonPath('data.records.total', 1);
    }

    public function test_query_scaling(): void
    {
        $this->target = $this->makeTarget();
        $this->task('completed', [], $this->staff);
        $measure = function () {
            $result = [];
            foreach (['overview', 'trends', 'targets', 'productivity'] as $section) {
                DB::flushQueryLog();
                DB::enableQueryLog();
                try {
                    $this->getJson(self::API.$section)->assertOk();
                    $result[$section] = count(DB::getQueryLog());
                } finally {
                    DB::disableQueryLog();
                }
            }

            return $result;
        };
        $measure();
        $small = $measure();
        for ($i = 0; $i < 6; $i++) {
            $this->staff[] = $this->account('employee');
            $this->target = $this->makeTarget();
            $this->task('completed', [], $this->staff);
            $this->task('todo', [], $this->staff);
        }
        $large = $measure();
        fwrite(STDERR, 'SQL '.json_encode([$small, $large])."\n");
        $this->assertSame($small, $large);
    }

    public function test_totals_and_productivity(): void
    {
        $this->target = $this->makeTarget();
        $shared = $this->task('completed', [], $this->staff);
        for ($i = 0; $i < 5; $i++) {
            $this->task('completed');
        }
        $this->task('in_progress', [], [$this->staff[0]]);
        $this->task('in_progress', [], [$this->staff[0]]);
        $this->task();
        $this->task();
        $this->task('completed', ['parent_id' => $shared]);
        $this->task('todo', ['deleted_at' => now()]);
        $this->getJson(self::API.'overview')->assertOk()->assertJsonPath('data.period', 'this_month')
            ->assertJsonPath('data.tasks.total', 10)->assertJsonPath('data.tasks.completed', 6)->assertJsonPath('data.tasks.in_progress', 2)
            ->assertJsonPath('data.tasks.pending', 2)->assertJsonPath('data.tasks.overdue', 4)->assertJsonPath('data.tasks.completion_percentage', 60);
        $this->getJson(self::API.'productivity?per_page=2')->assertOk()->assertJsonPath('data.records.total', 3)
            ->assertJsonPath('data.records.data.0.completion_percentage', 33.33)->assertJsonPath('data.records.data.0.activities', 7)
            ->assertJsonPath('data.records.data.1.activities', 0)->assertJsonPath('data.records.data.1.completed', 1);
        $this->getJson(self::API.'productivity?page=2&per_page=2')->assertJsonPath('data.records.data.0.completed', 1);
        $this->getJson(self::API.'productivity?sort=unknown')->assertUnprocessable();
        $this->getJson(self::API.'overview?division_id='.$this->staff[0]->employee->division_id)->assertJsonPath('data.tasks.completion_percentage',33.33);
        $this->getJson(self::API.'targets')->assertJsonPath('data.records.data.0.progress_percent',60);
        $this->getJson(self::API.'upcoming?kind=overdue_tasks')->assertJsonPath('data.records.total',4);
    }
}
