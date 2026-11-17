<?php

namespace App\Http\Requests\Target;

use App\Http\Requests\ApiFormRequest;

class StoreTargetRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'target_value' => 'required|numeric|gt:0',
            'unit' => 'required|string|max:50',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'employee_ids' => 'required|array|min:1',
            'employee_ids.*' => 'required|integer|distinct|exists:employees,id',
        ];
    }
}
