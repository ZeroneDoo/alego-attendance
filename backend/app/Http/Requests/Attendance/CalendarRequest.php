<?php

namespace App\Http\Requests\Attendance;

class CalendarRequest extends AttendanceRequest
{
    public function rules(): array
    {
        return ['month' => 'required|date_format:Y-m'];
    }
}
