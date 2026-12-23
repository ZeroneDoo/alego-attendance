<?php

namespace App\Http\Requests\Target;

class UpdateTargetRequest extends StoreTargetRequest
{
    public function rules(): array
    {
        return ['revision' => 'required|integer|min:1', 'start_date' => 'sometimes|required|date_format:Y-m-d',
            'end_date' => 'nullable|date_format:Y-m-d'] + parent::rules();
    }
}
