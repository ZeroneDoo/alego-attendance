<?php

namespace Database\Seeders;

use App\Interfaces\AccountRepositoryInterface;
use App\Models\Division;
use App\Models\Employee;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            app(AccountRepositoryInterface::class)->serializeChanges();
            $emails = [
                'super_admin' => strtolower(trim((string) env('ALEGO_BOOTSTRAP_EMAIL'))),
                'operator' => strtolower(trim((string) env('ALEGO_BOOTSTRAP_OPERATOR_EMAIL'))),
            ];
            $existing = User::exists() || Division::exists();
            if ($existing && ! array_filter($emails)) {
                return;
            }
            if (count(array_unique($emails)) !== 2) {
                throw new \RuntimeException('Bootstrap identities conflict.');
            }
            foreach ($emails as $role => $email) {
                if (! filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 100) {
                    throw new \RuntimeException('Provide both bootstrap emails privately.');
                }
                if ($existing && ! User::whereRaw('LOWER(TRIM(email)) = ?', [$email])->where('role', $role)->exists()) {
                    throw new \RuntimeException('Existing installation conflicts with bootstrap. Review manually.');
                }
            }
            if ($existing) {
                return;
            }

            $password = (string) env('ALEGO_BOOTSTRAP_PASSWORD');
            if (mb_strlen(trim($password)) < 8 || strlen($password) > 72 || str_contains($password, chr(0))) {
                throw new \RuntimeException('Configure secure bootstrap credentials on the server.');
            }
            $audit = app(ActivityLogService::class);
            foreach ($emails as $role => $email) {
                $account = User::create([
                    'name' => $role === 'operator' ? 'Operator' : 'Super Admin',
                    'email' => $email,
                    'role' => $role,
                    'is_active' => true,
                    'password' => $role === 'super_admin' ? Hash::make($password) : null,
                ]);
                $audit->record('account.bootstrap', $account);
            }
            if (! app()->environment('local', 'testing') || env('ALEGO_BOOTSTRAP_DEMO') !== true) {
                return;
            }
            $division = Division::create(['name' => 'Demo']);
            foreach (['admin', 'employee'] as $role) {
                $account = User::create(['name' => ucfirst($role) . ' Demo', 'email' => $role . '@example.test', 'role' => $role, 'password' => null, 'is_active' => true]);
                $profile = Employee::create(['user_id' => $account->id, 'division_id' => $division->id, 'position' => 'Demo', 'join_date' => now()]);
                $profile->update(['employee_code' => 'EMP' . str_pad((string) $profile->id, 4, '0', STR_PAD_LEFT)]);
                $audit->record('account.bootstrap', $account);
                $audit->record('employee.created', $profile);
            }
        });
    }
}
