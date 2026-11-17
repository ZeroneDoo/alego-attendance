<?php

namespace App\Http\Requests\Activity;

use App\Http\Requests\ApiFormRequest;

class StoreActivityRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'target_assignment_id' => 'required|integer|exists:target_assignments,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'result_value' => 'required|numeric|min:0',
            'activity_date' => 'required|date',
        ];
    }
}
