<?php

namespace App\Http\Requests\Division;

use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class UpdateDivisionRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('divisions', 'name')->ignore($this->route()->parameter('division')),
            ],
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ];
    }
}
