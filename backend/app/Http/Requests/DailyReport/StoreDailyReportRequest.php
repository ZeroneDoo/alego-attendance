<?php

namespace App\Http\Requests\DailyReport;

use App\Http\Requests\ApiFormRequest;

class StoreDailyReportRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['title' => ['bail', 'required', 'string', 'max:255', 'regex:/\S/u'], 'description' => ['bail', 'required', 'string', 'max:10000', 'regex:/\S/u']];
    }
}
