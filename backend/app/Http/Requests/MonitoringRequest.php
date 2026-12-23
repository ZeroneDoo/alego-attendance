<?php

namespace App\Http\Requests;

final class MonitoringRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['from' => 'sometimes|date_format:Y-m-d', 'to' => 'sometimes|date_format:Y-m-d', 'interval' => 'sometimes|in:hour,day', 'page' => 'sometimes|integer|min:1|max:100000',
            'sort' => 'sometimes|in:requests,latency',
            'status' => 'sometimes|in:active,resolved',
            'severity' => 'sometimes|in:critical,warning',
            'category' => 'sometimes|in:failed_login,server_error,latency,volume,heartbeat',
        ];
    }
}
