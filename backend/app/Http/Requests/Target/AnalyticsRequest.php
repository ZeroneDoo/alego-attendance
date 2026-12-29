<?php

namespace App\Http\Requests\Target;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AnalyticsRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if ($user->role !== 'employee') {
            return true;
        }

        return (! $this->has('employee_id') || $this->integer('employee_id') === $user->employee->id)
            && (! $this->has('division_id') || $this->integer('division_id') === $user->employee->division_id);
    }

    public function rules(): array
    {
        $custom = ['required_if:period,custom', 'prohibited_unless:period,custom', 'date_format:Y-m-d', 'after_or_equal:1000-01-01', 'before:9999-12-31'];
        $id = ['sometimes', 'integer', 'min:1'];

        return [
            'period' => 'sometimes|string|in:today,last_7_days,last_30_days,this_month,last_month,this_year,custom',
            'start_date' => $custom,
            'end_date' => [...$custom, 'after_or_equal:start_date'],
            'employee_id' => [...$id, 'exists:employees,id'],
            'division_id' => [...$id, 'exists:divisions,id'],
            'target_id' => $id,
            'target_category_id' => [...$id, 'exists:target_categories,id'],
            'page' => 'sometimes|integer|min:1|max:1000000',
            'per_page' => 'sometimes|integer|between:1,50',
            'sort' => ['sometimes', 'string', Rule::in(['name', 'assigned', 'completed', 'overdue', 'activities', 'completion_percentage'])],
            'direction' => 'sometimes|in:asc,desc',
            'kind' => 'sometimes|string|in:targets,tasks,overdue_tasks,follow_ups,overdue_follow_ups',
        ];
    }
}
