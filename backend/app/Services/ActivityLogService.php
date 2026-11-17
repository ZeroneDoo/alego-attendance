<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class ActivityLogService
{
    public function __construct(
        protected Request $request
    ) {}

    public function record(string $event, ?Model $subject = null, array $properties = []): ActivityLog
    {
        return ActivityLog::create([
            'user_id' => $this->request->user()?->id,
            'event' => $event,
            'subject_type' => $subject
                ? get_class($subject)
                : null,
            'subject_id' => $subject?->getKey(),
            'properties' => $properties,
            'ip_address' => $this->request->ip(),
            'user_agent' => $this->request->userAgent(),
        ]);
    }

    public function recordCreated(string $event, Model $subject): ActivityLog
    {
        return $this->record($event, $subject, [
            'attributes' => $subject->getAttributes(),
        ]);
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
        return $this->record($event, $subject, [
            'attributes' => $subject->getAttributes(),
        ]);
    }
}
