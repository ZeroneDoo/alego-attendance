<?php

namespace App\Services;

use App\Models\User;

final class AuditProperties
{
    public static function safe(array $input): array
    {
        $safe = [];
        foreach (['subtask', 'assignees_changed', 'labels_changed'] as $key) {
            if (is_bool($input[$key] ?? null)) {
                $safe[$key] = $input[$key];
            }
        }
        foreach (['uploads', 'removals', 'holiday_id', 'count', 'version', 'revision', 'target_id', 'daily_report_id'] as $key) {
            if (is_int($input[$key] ?? null) && $input[$key] >= 0) {
                $safe[$key] = $input[$key];
            }
        }
        foreach (['added', 'removed'] as $key) {
            if (is_array($input[$key] ?? null)) {
                $safe[$key] = count($input[$key]);
            } elseif (is_int($input[$key] ?? null) && $input[$key] >= 0) {
                $safe[$key] = $input[$key];
            }
        }
        foreach (['before', 'days'] as $key) {
            $days = $input[$key] ?? null;
            if (is_array($days) && count($days) <= 7 && array_is_list($days)
                && !array_filter($days, fn ($day) => !is_int($day) || $day < 1 || $day > 7)) {
                $safe[$key] = $days;
            }
        }
        if (in_array($input['provider'] ?? null, ['credentials', 'google'], true)) {
            $safe['provider'] = $input['provider'];
        }

        if (in_array($input['reason'] ?? null, ['self', 'password', 'recovery', 'employee.identity', 'employee.lifecycle'], true)) {
            $safe['reason'] = $input['reason'];
        }

        $changes = $input['changes'] ?? $input;
        foreach (['role', 'is_active', 'status', 'start_time', 'end_time'] as $field) {
            $old = $changes['old'][$field] ?? null;
            $new = $changes['new'][$field] ?? null;
            if ($old !== $new && self::valid($field, $old) && self::valid($field, $new)) {
                $safe['changes']['old'][$field] = $old;
                $safe['changes']['new'][$field] = $new;
            }
        }

        return $safe;
    }

    private static function valid(string $field, mixed $value): bool
    {
        return match ($field) {
            'role' => in_array($value, User::ROLES, true),
            'is_active' => is_bool($value),
            'status' => in_array($value, ['todo', 'in_progress', 'completed'], true),
            'start_time', 'end_time' => is_string($value) && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $value),
        };
    }
}
