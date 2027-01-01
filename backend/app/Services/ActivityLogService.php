<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ActivityLogService
{
    public function __construct(
        protected Request $request
    ) {}

    public function record(string $event, ?Model $subject = null, array $properties = []): ActivityLog
    {
        $actor = match ($event) {
            'auth.login', 'auth.logout', 'auth.google.linked' => $subject instanceof User ? $subject : null,
            'auth.failed', 'account.bootstrap', 'account.recover', 'auth.hybrid.prepare', 'auth.hybrid.unlink' => null,
            default => $this->request->user(),
        };
        $attributes = $this->request->attributes;
        if (!$attributes->has('audit.request_id')) {
            $attributes->set('audit.request_id', (string) Str::uuid());
        }
        $ip = $this->request->ip();

        return ActivityLog::create([
            'user_id' => $actor?->id,
            'actor_id' => $actor?->id,
            'actor_name' => $actor?->name,
            'actor_role' => $actor?->role,
            'request_id' => $attributes->get('audit.request_id'),
            'outcome' => $event === 'auth.failed' ? 'failure' : 'success',
            'event' => $event,
            'subject_type' => $subject
                ? get_class($subject)
                : null,
            'subject_id' => $subject?->getKey(),
            'properties' => AuditProperties::safe($properties),
            'ip_address' => $this->request->route() && filter_var($ip, FILTER_VALIDATE_IP) ? $ip : null,
            'user_agent' => $this->clientFamily(),
        ]);
    }

    private function clientFamily(): ?string
    {
        $agent = $this->request->userAgent();
        if (!$agent || !$this->request->route()) {
            return null;
        }
        $browser = match (true) {
            str_contains($agent, 'Edg/') => 'Edge',
            str_contains($agent, 'Chrome/') => 'Chrome',
            str_contains($agent, 'Firefox/') => 'Firefox',
            str_contains($agent, 'Safari/') => 'Safari',
            default => 'unknown',
        };
        $device = preg_match('/iPad|Tablet/i', $agent) ? 'tablet'
            : (preg_match('/Mobile|Android/i', $agent) ? 'mobile' : (preg_match('/Windows|Macintosh|X11/', $agent) ? 'desktop' : 'unknown'));

        return $browser.'/'.$device;
    }

    public function recordCreated(string $event, Model $subject): ActivityLog
    {
        return $this->record($event, $subject);
    }

    public function recordUpdated(string $event, Model $subject, array $oldValues, array $newValues): ActivityLog
    {
        return $this->record($event, $subject, [
            'changes' => [
                'old' => $oldValues,
                'new' => $newValues,
            ],
        ]);
    }

    public function recordDeleted(string $event, Model $subject): ActivityLog
    {
        return $this->record($event, $subject);
    }
}
