<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\CustomerCategory;
use App\Models\Division;
use App\Models\User;
use Database\Seeders\CustomerCategorySeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CustomerTest extends TestCase
{
    private User $owner;

    private array $input = ['name' => 'Klub Uji', 'category_id' => 1];

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertTrue(app()->environment('testing'));
        config(['database.default' => 'sqlite', 'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.url' => null, 'cache.default' => 'array', 'monitoring.enabled' => false]);
        DB::purge('sqlite');
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
        Storage::fake('local');
        $this->seed(CustomerCategorySeeder::class);
        $this->owner = $this->login('employee');
    }

    private function login(string $role): User
    {
        $code = bin2hex(random_bytes(5));
        $user = User::create(['role' => $role, 'name' => 'Uji', 'email' => $code.'@example.test', 'password' => null, 'is_active' => true]);
        if ($role === 'employee') {
            $user->employee()->create(['employee_code' => $code, 'position' => 'Staf', 'join_date' => '2026-01-01',
                'division_id' => Division::create(['name' => $code])->id]);
        }
        Sanctum::actingAs($user);

        return $user;
    }

    public function test_role_ownership_and_history(): void
    {
        $this->postJson('/api/customers', $this->input + ['created_by' => 999])->assertUnprocessable();
        $this->postJson('/api/customers', $this->input)->assertCreated();
        $this->assertDatabaseHas('customers', ['created_by' => $this->owner->id, 'status' => 'prospect']);
        $this->login('employee');
        $this->getJson('/api/customers/1')->assertOk();
        $this->putJson('/api/customers/1', $this->input)->assertForbidden();
        $this->postJson('/api/customers/1/archive')->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->postJson('/api/customers/1/archive')->assertOk();
        $this->login('employee');
        $this->postJson('/api/customers/1/restore')->assertForbidden();
        Sanctum::actingAs($this->owner);
        $this->getJson('/api/customers/1')->assertNotFound();
        $this->postJson('/api/customers/1/restore')->assertForbidden();
        $this->login('admin');
        $this->postJson('/api/customers/1/restore')->assertOk();

        $this->putJson('/api/customers/1', $this->input + ['status' => 'active'])->assertOk();
        $this->login('super_admin');
        $this->putJson('/api/customers/1', $this->input)->assertForbidden();
        $this->postJson('/api/customers/1/restore')->assertForbidden();
        $this->getJson('/api/customers?status=active')->assertJsonPath('data.summary.active', 1);
        $this->login('operator');
        foreach (['customers', 'customers/1', 'customers/1/logo', 'customer-categories'] as $url) {
            $this->getJson('/api/'.$url)->assertForbidden();
        }
        $this->postJson('/api/customers', $this->input)->assertForbidden();
        $this->assertDatabaseHas('activity_logs', ['event' => 'customer.restored']);
    }

    public function test_categories(): void
    {
        $this->seed(CustomerCategorySeeder::class);
        $this->getJson('/api/customer-categories')->assertJsonCount(9, 'data');
        $this->postJson('/api/customer-categories', ['name' => 'Baru'])->assertForbidden();
        $this->login('admin');
        $this->postJson('/api/customer-categories', ['name' => 'sekolah'])->assertUnprocessable();
        $this->postJson('/api/customer-categories', ['name' => 'Baru'])->assertCreated();
        $this->putJson('/api/customer-categories/1', ['name' => 'Uji'])->assertOk();
        $this->postJson('/api/customers', $this->input)->assertCreated();
        $this->postJson('/api/customer-categories/1/archive')->assertOk();
        $this->deleteJson('/api/customer-categories/1')->assertStatus(405);
        $this->getJson('/api/customers/1')->assertJsonPath('data.category.name', 'Uji');
        $this->postJson('/api/customers', $this->input)->assertUnprocessable();
        Sanctum::actingAs($this->owner);
        $this->getJson('/api/customer-categories')->assertJsonCount(9, 'data');
        $this->login('super_admin');
        $this->postJson('/api/customer-categories/1/restore')->assertForbidden();
        $this->login('admin');
        $this->postJson('/api/customer-categories/1/restore')->assertOk();
        $this->assertNull(CustomerCategory::find(1)->archived_at);
        $this->putJson('/api/customer-categories/1', ['name' => 'Uji'])->assertOk();
        foreach (['created', 'updated', 'archived', 'restored'] as $action) {
            $this->assertSame(1, \App\Models\ActivityLog::where('event', 'customer_category.'.$action)->count());
        }
    }

    public function test_matching_and_safe_links(): void
    {
        foreach (['website' => 'javascript:alert(1)', 'maps_url' => 'https://google.com.example.test/maps', 'instagram' => 'https://x.test', 'whatsapp' => 'abc', 'facebook' => ['invalid']] as $key => $value) {
            $this->postJson('/api/customers', $this->input + [$key => $value])->assertUnprocessable();
        }
        $this->postJson('/api/customers', $this->input + ['whatsapp' => '0812-3456-7890', 'maps_url' => 'https://maps.app.goo.gl/test'])->assertCreated();
        $this->getJson('/api/customers?search=0812')->assertJsonPath('data.records.data.0.whatsapp', '6281234567890');
        $this->putJson('/api/customers/1', $this->input)->assertJsonPath('data.id', 1);
        $this->postJson('/api/customers', ['name' => 'KLUB   uji'] + $this->input)->assertJsonPath('data.duplicates.0.id', 1);
        $next = ['name' => 'Tes', 'whatsapp' => '+62 81234567890'] + $this->input;
        $this->postJson('/api/customers', $next)->assertJsonPath('data.duplicates.0.id', 1);
        $this->assertDatabaseCount('customers', 1);
        $this->postJson('/api/customers', $next + ['confirm_duplicate' => true])->assertCreated();
        foreach (['A', 'B'] as $name) {
            $this->postJson('/api/customers', ['name' => $name] + $this->input)->assertCreated();
        }
        $this->assertSame(4, Customer::distinct()->count('code'));
    }

    public function test_summary_filters_and_audit_privacy(): void
    {
        $this->login('admin');
        foreach (range(1, 11) as $n) {
            $this->postJson('/api/customers', [
                'name' => 'Organisasi '.$n, 'pic' => 'Kontak QA', 'source' => 'Referral',
                'category_id' => 1, 'email' => 'private@example.test', 'status' => 'inactive',
            ])->assertCreated();
        }
        $this->getJson('/api/customers?category_id=1&source=Referral&status=inactive&search=Kontak&page=2')
            ->assertJsonPath('data.summary.total', 11)->assertJsonCount(1, 'data.records.data');
        $this->getJson('/api/customers?source=Website')->assertJsonPath('data.summary.total', 0);
        $this->assertFalse(DB::table('activity_logs')->where('properties', 'like', '%private@example.test%')->exists());
    }

    public function test_private_logos_and_rollback(): void
    {
        foreach ([UploadedFile::fake()->createWithContent('a.jpg', 'invalid'), UploadedFile::fake()->image('a.png')->size(5121)] as $bad) {
            $this->postJson('/api/customers', $this->input + ['logo' => $bad])->assertUnprocessable();
        }
        $this->postJson('/api/customers', $this->input + ['logo' => UploadedFile::fake()->image('a.png')])->assertCreated();
        $old = Customer::first()->logo_path;
        $this->getJson('/api/customers/1/logo')->assertOk()->assertHeader('Content-Type', 'image/png');
        $this->getJson('/api/customers/1')->assertJsonMissingPath('data.logo_path');
        $this->putJson('/api/customers/1', $this->input + ['logo' => UploadedFile::fake()->image('b.jpg')])->assertOk();
        Storage::disk('local')->assertMissing($old);
        $path = Customer::first()->logo_path;
        DB::statement("CREATE TRIGGER reject_audit BEFORE INSERT ON activity_logs BEGIN SELECT RAISE(ABORT, 'QA'); END");
        $this->putJson('/api/customers/1', $this->input + ['logo' => UploadedFile::fake()->image('c.png')])->assertStatus(500);
        $this->assertSame([$path], Storage::disk('local')->allFiles('customer-logos'));
        $this->assertSame($path,Customer::first()->logo_path);
    }
}
