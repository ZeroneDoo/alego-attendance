<?php

namespace App\Http\Requests\Activity;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ActivityRequest extends FormRequest
{
    public const TYPES = ['phone','whatsapp','email','meeting','visit','follow_up','task_work','note','other'];

    public function rules(): array
    {
        $rules = ['revision' => 'sometimes|integer|min:1'];
        if ($this->isMethod('DELETE')) {
            return $rules;
        }
        $create = $this->isMethod('POST');
        $required = $create ? 'required' : 'sometimes|required';
        $rules += [
            'type' => [$create ? 'required' : 'sometimes', Rule::in(self::TYPES)],
            'title' => $required.'|string|max:255',
            'description' => $required.'|string|max:10000',
            'activity_date' => $required.'|date_format:Y-m-d',
            'activity_time' => $required.'|date_format:H:i',
            'outcome' => 'nullable|string|max:10000',
            'follow_up_date' => 'nullable|date_format:Y-m-d',
            'follow_up_notes' => 'nullable|string|max:10000',
            'attachments' => 'sometimes|array|list|max:5',
            'attachments.*' => 'required|file|max:5120|mimetypes:image/jpeg,image/png,image/webp,application/pdf',
        ];
        if ($create) {
            return $rules + ['customer_id'=>'sometimes|integer|min:1','target_id'=>'sometimes|integer|min:1',
                'task_id'=>'sometimes|integer|min:1','complete_task'=>'sometimes|boolean',
                'before_id'=>'sometimes|integer|min:1|prohibited_unless:complete_task,1,true',
                'after_id'=>'sometimes|integer|min:1|prohibited_unless:complete_task,1,true'];
        }
        return $rules + ['remove_attachment_ids'=>'sometimes|array|list|max:5',
            'remove_attachment_ids.*'=>'integer|min:1|distinct'];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $fields = array_diff(array_keys($this->all()), ['_method']);
            if (array_diff($fields, array_keys($this->rules())) ||
                ($this->isMethod('PATCH') && !array_diff($fields, ['revision']))) {
                $validator->errors()->add('activity', 'Bidang aktivitas tidak valid.');
            }
        });
    }
}
