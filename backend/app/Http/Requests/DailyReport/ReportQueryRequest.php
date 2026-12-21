<?php

namespace App\Http\Requests\DailyReport;

use App\Http\Requests\ApiFormRequest;

class ReportQueryRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['per_page' => 'integer|between:1,100', 'page' => 'integer|between:1,1000000', 'date' => 'date_format:Y-m-d', 'employee_id' => 'integer|min:1', 'division_id' => 'integer|min:1', 'account_status' => 'in:active,all', 'status' => 'in:submitted,pending,missed,exempt,optional,unknown,not_checked_in'];
    }
}
