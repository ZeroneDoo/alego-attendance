<?php

namespace App\Http\Requests\Target;

use App\Models\Target;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTargetRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('employee_ids') && is_string($this->employee_ids)) {
            $this->merge(['employee_ids' => json_decode($this->employee_ids)]);
        }
        if ($this->isMethod('POST')) {
            $this->mergeIfMissing(['start_date' => now('Asia/Jakarta')->toDateString()]);
        }
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255', 'description' => 'nullable|string|max:10000',
            'customer_id' => 'nullable|integer|min:1', 'category_id' => 'nullable|integer|min:1',
            'priority' => ['sometimes', Rule::in(Target::PRIORITIES)],
            'start_date' => 'required|date_format:Y-m-d', 'end_date' => 'nullable|date_format:Y-m-d|after_or_equal:start_date',
            'employee_ids' => 'sometimes|array|list', 'employee_ids.*' => 'required|integer|min:1|distinct',
            'cover' => ['bail', 'nullable', 'file', 'max:5120', 'image', 'mimes:jpg,jpeg,png,webp', function ($key, $file, $fail) {
                $image = @getimagesize($file->getRealPath());
                if (! $image || ! in_array($image[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
                    $fail('Isi gambar tidak valid.');
                }
            }],
            'code' => 'missing', 'created_by' => 'missing', 'status' => 'missing', 'progress_percent' => 'missing',
            'archived_at' => 'missing', 'cover_path' => 'missing',
        ];
    }
}
