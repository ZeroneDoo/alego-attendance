<?php

return [
    'enabled' => env('MONITORING_ENABLED', true),
    'failed_logins' => 5,
    'minimum_requests' => 20,
    'server_error_percent' => 5,
    'p95_ms' => 1500,
    'volume_multiplier' => 3,
    'baseline_days' => 7,
    'minimum_days' => 3,
    'heartbeat_seconds' => 180,
    'cooldown_seconds' => 600,
];
