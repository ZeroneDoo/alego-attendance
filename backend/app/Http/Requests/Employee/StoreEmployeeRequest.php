<?php

namespace App\Http\Requests\Employee;

use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

class StoreEmployeeRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'email' => 'required|string|email|max:100',
            'role' => ['required', 'string', Rule::in($this->user()->managedRoles())],
            'is_active' => 'sometimes|boolean',
            'division_id' => 'required_if:role,employee|nullable|integer|exists:divisions,id',
            'position' => 'required_if:role,employee|nullable|string|max:100',
            'phone' => 'nullable|string|max:20',
            'avatar' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
            'join_date' => 'required_if:role,employee|nullable|date_format:Y-m-d',
        ];
    }

    public function after(): array
    {
        return [function ($validator) {
            if (array_diff($this->keys(), array_keys($this->rules()), ['_method'])) {
                $validator->errors()->add('profile', 'Bidang profil tidak diizinkan.');
            }
        }];
    }
}
