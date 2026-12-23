<?php

namespace App\Http\Requests\Attendance;

use Carbon\CarbonImmutable;

class AttendanceQueryRequest extends AttendanceRequest
{
    public function rules(): array
    {
        return [
            'page' => 'integer|min:1',
            'limit' => 'integer|between:1,100',
            'per_page' => 'integer|between:1,100',
            'employee_id' => 'integer|min:1',
            'division_id' => 'integer|min:1',
            'account_status' => 'in:active,all',
            'date' => 'date_format:Y-m-d|prohibits:start_date,end_date,week_start',
            'week_start' => 'date_format:Y-m-d|prohibits:start_date,end_date',
            'start_date' => 'required_with:end_date|date_format:Y-m-d',
            'end_date' => 'required_with:start_date|date_format:Y-m-d|after_or_equal:start_date',
        ];
    }

    public function filters(bool $monitoring = false): array
    {
        $filters = $this->validated();
        if (isset($filters['week_start'])) {
            $filters['start_date'] = $filters['week_start'];
            $filters['end_date'] = CarbonImmutable::parse($filters['week_start'])->addDays(6)->toDateString();
        } elseif (isset($filters['date']) || ($monitoring && ! isset($filters['start_date']))) {
            $filters['start_date'] = $filters['end_date'] = $filters['date'] ?? today()->toDateString();
        }
        $filters['per_page'] = (int) ($filters['per_page'] ?? $filters['limit'] ?? 10);

        return $filters;
    }
}
