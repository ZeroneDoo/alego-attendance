<?php

namespace App\Http\Controllers\API\Auth;

use App\Classes\ApiResponseClass as Api;
use App\Interfaces\AccountRepositoryInterface;
use App\Models\User;
use App\Services\ActivityLogService;
use App\Services\ApplicationSessions;
use App\Services\GoogleIdentity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

final class GoogleController
{
    public function __construct(private AccountRepositoryInterface $accounts, private ApplicationSessions $sessions, private ActivityLogService $audit) {}

    public function session(Request $request)
    {
        $fields = $request->validate(['sid' => 'required|string|size:64']);

        return Api::sendResponse($this->sessions->resolve($fields['sid']), 'OK');
    }

    public function start(Request $request)
    {
        $nonce = $request->validate(['nonce' => 'required|string|min:32|max:255'])['nonce'];
        DB::transaction(function () use ($nonce) {
            $this->accounts->serializeChanges();
            $created = DB::table('google_login_attempts')->insertOrIgnore([
                'nonce_hash' => hash('sha256', $nonce), 'issued_at' => now(),
                'revision' => DB::table('account_locks')->where('id', 1)->value('revision'),
            ]);
            abort_unless($created, 401);
        });

        return Api::sendResponse(null, 'OK');
    }

    public function exchange(Request $request, GoogleIdentity $google)
    {
        $proof = $request->validate(['id_token' => 'required|string|max:16384'])['id_token'];
        try {
            $identity = $google->verify($proof);
        } catch (\Throwable) {
            return Api::sendError('Login Google tidak dapat diverifikasi.', 401);
        }
        $result = DB::transaction(function () use ($identity) {
            $this->accounts->serializeChanges();
            $used = DB::table('google_login_attempts')->where('nonce_hash', hash('sha256', $identity['nonce']))
                ->where('revision', DB::table('account_locks')->where('id', 1)->value('revision'))
                ->whereNull('consumed_at')->where('issued_at', '>', now()->subMinutes(10))
                ->where('issued_at', '<=', now()->setTimestamp($identity['iat'] + 30))
                ->update(['consumed_at' => now()]);
            abort_unless($used === 1, 401);
            $users = User::lockForUpdate()->whereRaw('LOWER(TRIM(email)) = ?', [$identity['email']])->limit(2)->get();
            $user = $users->first();
            abort_unless($users->count() === 1 && \App\Services\IdentityMode::allows($user, 'google'), 401);
            if ($user->google_subject === null) {
                abort_if(User::where('google_subject', $identity['subject'])->exists(), 401);
                $user->forceFill(['google_subject' => $identity['subject'], 'google_linked_at' => now(), 'email_verified_at' => now()])->saveOrFail();
                $this->audit->record('auth.google.linked', $user, ['actor_id' => $user->id]);
            } else {
                abort_unless(hash_equals($user->google_subject, $identity['subject']), 401);
            }

            return $this->sessions->issue($user, 'google');
        }, 3);

        return Api::sendResponse($result,'OK');
    }
}
