<?php

namespace App\Console\Commands;

use App\Interfaces\AccountRepositoryInterface;
use App\Models\User;
use App\Services\ActivityLogService;
use App\Services\IdentityMode;
use App\Services\PrivilegedPassword;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

final class PrepareHybrid extends Command
{
    protected $signature = 'alego:prepare-hybrid {id} {--apply}';

    protected $description = 'Inspect or prepare privileged identities during approved maintenance';

    public function handle(AccountRepositoryInterface $accounts, ActivityLogService $audit): int
    {
        $id = (string) $this->argument('id');
        if (PHP_SAPI !== 'cli' || ! ctype_digit($id) || IdentityMode::mode() !== 'dual') {
            return self::FAILURE;
        }
        $query = User::where('role', 'super_admin');
        $ids = (clone $query)->whereNotNull('google_subject')->pluck('id');
        $this->info('Linked Super Admin IDs: '.$ids->join(','));
        $this->info('Permanent candidates: '.(clone $query)->where('is_active', true)->whereNotNull('password')->where('must_change_password', false)->where('hybrid_managed', false)->count());
        if (! $this->option('apply')) {
            return self::SUCCESS;
        }
        if (! $this->input->isInteractive() || ! $this->confirm('Cutover disetujui, akses dibatasi, backup dan recovery diverifikasi?')) {
            return self::FAILURE;
        }
        $password = $this->secret('Kata sandi permanen Super Admin', false);
        if (! is_string($password) || mb_strlen($password) < 8 || strlen($password) > 72) {
            return self::FAILURE;
        }

        return DB::transaction(function () use ($id, $accounts, $audit, $password, $query, $ids) {
            $accounts->serializeChanges();
            $admins = $query->lockForUpdate()->get();
            $admin = $admins->find($id);
            if (! $admin || $admin->must_change_password || ! IdentityMode::allows($admin, 'credentials') ||
                ! PrivilegedPassword::matches($password, $admin) ||
                $admins->whereNotNull('google_subject')->pluck('id')->sort()->values()->all() !== $ids->sort()->values()->all()) {
                return self::FAILURE;
            }
            foreach ($admins as $user) {
                if ($user->google_subject !== null || $user->google_linked_at !== null || $user->email_verified_at !== null) {
                    $user->forceFill(['google_subject' => null, 'google_linked_at' => null, 'email_verified_at' => null])->saveOrFail();
                    $audit->record('auth.hybrid.unlink', $user, ['actor_id' => $admin->id]);
                }
            }
            $count = DB::table('personal_access_tokens')->delete();
            $pending = DB::table('google_login_attempts')->whereNull('consumed_at')->update(['consumed_at' => now()]);
            if ($count || $pending || $ids->isNotEmpty()) {
                DB::table('account_locks')->where('id', 1)->increment('revision');
                $audit->record('auth.hybrid.prepare', $admin, ['sessions' => $count, 'pending' => $pending]);
            }

            return self::SUCCESS;
        });
    }
}
