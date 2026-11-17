<?php

namespace App\Http\Requests\Employee;

use App\Http\Requests\ApiFormRequest;
use App\Models\Employee;
use Illuminate\Validation\Rule;

class UpdateEmployeeRequest extends ApiFormRequest
{
    public function rules(): array
    {
        $employeeId = $this->route()->parameter('employee');
        $employee = Employee::findOrFail($employeeId);

        return [
            'name' => 'sometimes|string|max:100',
            'email' => [
                'sometimes',
                'email',
                'max:100',
                Rule::unique('users', 'email')->ignore($employee->user_id),
            ],
            'password' => 'nullable|string|min:8',
            'role' => 'sometimes|string|in:admin,employee',
            'division_id' => 'nullable|integer|exists:divisions,id',
            'position' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:20',
            'is_active' => 'sometimes|boolean',
            'avatar' => [
                'sometimes',
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
            'join_date' => 'nullable|date',
        ];
    }
}
