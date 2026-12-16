<?php

// Router khusus CLI QA. Setiap request memeriksa koneksi sebelum mengakses aplikasi.
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

if (!in_array(PHP_SAPI, ['cli', 'cli-server'], true) || getenv('APP_ENV') !== 'testing') {
    exit(1);
}
$base = dirname(__DIR__, 3).'/backend';
require $base.'/vendor/autoload.php';
$app = require $base.'/bootstrap/app.php';
$work = realpath(getenv('ALEGO_QA_DIR'));
if (!$work || !is_file($work.'/qa-session')) {
    exit(1);
}
$app->useStoragePath($work.'/storage');
$app->make(Kernel::class)->bootstrap();
$database = getenv('DB_DATABASE');
if (!$app->environment('testing') || !preg_match('/^alego_attendance_test_[a-f0-9]{12}$/', $database)
    || DB::getDriverName() !== 'mysql' || DB::getDatabaseName() !== $database
    || DB::connection()->getConfig('host') !== '127.0.0.1' || (int) DB::connection()->getConfig('port') !== 19361
    || realpath(Storage::disk('local')->path('')) !== realpath($work.'/storage/app/private')) {
    throw new RuntimeException('Konfigurasi QA tidak sesuai.');
}
$server = DB::selectOne('SELECT DATABASE() db, VERSION() v, @@port port, @@datadir dir');
if ($server->db !== $database || (int) $server->port !== 19361 || !str_starts_with($server->v, '8.0.30')
    || realpath($server->dir) !== realpath($work.'/data')) {
    throw new RuntimeException('Instance QA tidak sesuai.');
}

if (PHP_SAPI === 'cli') {
    if (DB::select('SHOW TABLES') || strlen(getenv('QA_PASSWORD')) < 16) {
        exit(2);
    }
    if ($app->make(Kernel::class)->call('migrate', ['--no-interaction' => true]) !== 0) {
        exit(3);
    }
    DB::transaction(function () {
        $division = DB::table('divisions')->insertGetId(['name' => 'Divisi QA', 'is_active' => true]);
        foreach (['android', 'ios', 'probe'] as $device) {
            $password = $device === 'probe' ? getenv('PROBE_PASSWORD') : getenv('QA_PASSWORD');
            $id = DB::table('users')->insertGetId([
                'name' => 'QA '.strtoupper($device), 'role' => 'employee', 'is_active' => true,
                'email' => $device.'@example.test', 'password' => Hash::make($password),
            ]);
            DB::table('employees')->insert(['user_id' => $id, 'division_id' => $division, 'employee_code' => 'QA-'.$id]);
        }
    });
    file_put_contents($work.'/probe.png', (function () {
        $image = imagecreatetruecolor(320, 240);
        ob_start();
        imagepng($image);
        return ob_get_clean();
    })());
    echo "MySQL $server->v, skema kosong dan storage QA terverifikasi.\n";
    exit;
}

$app->handleRequest(Request::capture());
