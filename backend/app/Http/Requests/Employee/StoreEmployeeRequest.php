<?php

namespace App\Http\Requests\Employee;

use App\Http\Requests\ApiFormRequest;

class StoreEmployeeRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:100|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|string|in:admin,employee',
            'division_id' => 'nullable|exists:divisions,id',
            'position' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:20',
            'avatar' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
            'join_date' => 'nullable|date',
        ];
    }
}
