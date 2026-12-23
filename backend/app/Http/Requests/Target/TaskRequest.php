<?php

namespace App\Http\Requests\Target;

use App\Models\Target;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TaskRequest extends FormRequest
{
    public function operation(): string
    {
        if ($this->route('label') !== null) {
            return $this->isMethod('DELETE') ? 'label.delete' : 'label.update';
        }
        return $this->route('operation') ?? match ($this->method()) {
            'DELETE' => 'delete','PATCH' => 'update',
            default => $this->is('*/labels') ? 'label' : 'create',
        };
    }

    public function rules(): array
    {
        $operation = $this->operation();
        $assignees = ['assignee_ids' => 'present|array|list', 'assignee_ids.*' => 'required|integer|min:1|distinct'];
        $rules = match ($operation) {
            'label', 'label.update' => ['name' => 'required|string|max:100', 'color' => ['required', 'regex:/^#[a-fA-F0-9]{6}$/D']],
            'create','update' => [
                'title' => ($operation === 'create' ? 'required' : 'sometimes|required').'|string|max:255',
                'description' => 'nullable|string|max:10000', 'priority' => ['sometimes', Rule::in(Target::PRIORITIES)],
                'start_date' => 'nullable|date_format:Y-m-d', 'due_date' => 'nullable|date_format:Y-m-d',
                'label_ids' => 'sometimes|array|list', 'label_ids.*' => 'required|integer|min:1|distinct',
                'assignee_ids' => 'sometimes|array|list',
            ] + $assignees + ($operation === 'create' ? ['parent_id' => 'nullable|integer|min:1'] : []),
            'assign' => $assignees,
            'hierarchy' => ['parent_id' => 'present|nullable|integer|min:1'],
            'move' => ['status' => ['required', Rule::in(Target::STATUSES)], 'before_id' => 'nullable|integer|min:1', 'after_id' => 'nullable|integer|min:1'],
            default => [],
        };

        return ['revision' => 'required|integer|min:1'] + $rules;
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function ($validator) {
            $unknown = array_diff(array_keys($this->all()), array_keys($this->rules()));
            if ($unknown || ($this->operation() === 'update' && count($this->all()) === 1)) {
                $validator->errors()->add('task', 'Bidang perubahan tugas tidak valid.');
            }
        });
    }
}
