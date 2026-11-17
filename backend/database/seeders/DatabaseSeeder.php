<?php

namespace Database\Seeders;

use App\Models\Division;
use App\Models\Employee;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();
        $division = Division::create([
            'name' => 'Marketing',
        ]);

        $super = User::create([
            'name' => "Super Admin",
            'email' => "super.admin@alego.com",
            'password' => Hash::make('superadmin123'),
            'role' => 'super_admin',
            'is_active' => true,
        ]);

        Employee::create([
            'user_id' => $super->id,
            'division_id' => null,
            'employee_code' => 'SADM01',
            'position' => null,
            'phone' => null,
            'avatar' => null,
            'join_date' => Date::now(),
        ]);

        $admin = User::create([
            'name' => "Administrator",
            'email' => "admin@alego.com",
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        Employee::create([
            'user_id' => $admin->id,
            'division_id' => null,
            'employee_code' => 'ADM001',
            'position' => null,
            'phone' => null,
            'avatar' => null,
            'join_date' => Date::now(),
        ]);

        $user = User::create([
            'name' => "Budi Santoso",
            'email' => "budi@gmail.com",
            'password' => Hash::make('password123'),
            'role' => 'employee',
            'is_active' => true,
        ]);

        Employee::create([
            'user_id' => $user->id,
            'division_id' => $division->id,
            'employee_code' => 'EMP001',
            'position' => 'Marketing Staff',
            'phone' => '081234567890',
            'avatar' => null,
            'join_date' => Date::now(),
        ]);
    }
}
