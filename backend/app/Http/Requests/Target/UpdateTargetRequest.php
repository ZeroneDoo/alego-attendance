<?php

namespace App\Http\Requests\Target;

use App\Http\Requests\ApiFormRequest;

class UpdateTargetRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'target_value' => 'sometimes|required|numeric|gt:0',
            'unit' => 'sometimes|required|string|max:50',
            'start_date' => 'sometimes|required|date',
            'end_date' => 'sometimes|required|date|after_or_equal:start_date',
        ];
    }
}
