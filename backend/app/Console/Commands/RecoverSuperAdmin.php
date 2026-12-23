<?php

namespace App\Console\Commands;

use App\UseCases\Account\ManageAccounts;
use Illuminate\Console\Command;

class RecoverSuperAdmin extends Command
{
    protected $signature = 'alego:recover-super-admin {id} {--replace-email} {--reset-password}';

    protected $description = 'Aktifkan kembali Super Admin terdaftar melalui konsol server';

    public function handle(ManageAccounts $accounts): int
    {
        $id = (string) $this->argument('id');
        if (PHP_SAPI !== 'cli' || ! ctype_digit($id) || ! $this->input->isInteractive()) {
            return self::FAILURE;
        }
        $reset=(bool)$this->option('reset-password');
        if ($reset !== \App\Services\IdentityMode::hybrid() || ($reset && $this->option('replace-email'))) return self::FAILURE;
        if ($reset && !$this->confirm("Reset kata sandi Super Admin #$id dan hapus tautan Google?")) return self::FAILURE;
        $email = $this->ask('Email Super Admin');
        $replacement = null;
        if ($this->option('replace-email')) {
            $replacement = trim((string) $this->ask('Email Google pengganti'));
            if (! $replacement || $replacement !== $this->ask('Ulangi email pengganti') ||
               ! $this->confirm("Ganti identitas Super Admin #$id dan hapus tautan Google?")) {
                return self::FAILURE;
            }
        }
        if (! $email || ! $this->confirm("Aktifkan kembali Super Admin #$id dan cabut sesi lama?")) {
            return self::FAILURE;
        }
        try {
            $actor = function_exists('posix_geteuid') ? 'uid:'.posix_geteuid() : getenv('USERNAME');
            if (! $actor) {
                return self::FAILURE;
            }
            $changed = $accounts->recover((int) $id, $email, $actor, $replacement,$reset);
            if(is_string($changed)) $this->line('Kata sandi sementara (24 jam): '.$changed);
            $this->info($changed ? 'Akun dipulihkan. Login ulang diperlukan.' : 'Akun sudah aktif.');

            return self::SUCCESS;
        } catch (\Throwable) {
            $this->error('Pemulihan gagal. Periksa identitas dan akses server.');

            return self::FAILURE;
        }
    }
}
