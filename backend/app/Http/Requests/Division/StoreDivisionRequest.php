<?php

namespace App\Http\Requests\Division;

use App\Http\Requests\ApiFormRequest;

class StoreDivisionRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100|unique:divisions,name',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ];
    }
}
