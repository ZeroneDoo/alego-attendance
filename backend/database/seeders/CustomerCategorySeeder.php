<?php

namespace Database\Seeders;

use App\Models\CustomerCategory;
use Illuminate\Database\Seeder;

class CustomerCategorySeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Sekolah', 'Klub Olahraga', 'Akademi', 'Komunitas', 'Perusahaan', 'Instansi', 'Reseller', 'Individu', 'Lainnya'] as $name) {
            CustomerCategory::unguarded(fn () => CustomerCategory::firstOrCreate(['name_key' => strtolower($name)], ['name' => $name]));
        }
    }
}
