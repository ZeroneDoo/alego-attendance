<?php

namespace App\Http\Requests\Employee;

class UpdateEmployeeRequest extends StoreEmployeeRequest
{
    public function rules(): array
    {
        $rules = parent::rules();
        $rules['role'] = ['required', 'string', 'in:employee'];
        $rules['avatar'] = ['sometimes', 'required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'];

        return $rules;
    }
}
