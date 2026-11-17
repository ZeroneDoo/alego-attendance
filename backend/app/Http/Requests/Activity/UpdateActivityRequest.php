<?php

namespace App\Http\Requests\Activity;

use App\Http\Requests\ApiFormRequest;

class UpdateActivityRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'result_value' => 'sometimes|required|numeric|min:0',
            'activity_date' => 'sometimes|required|date',
        ];
    }
}
