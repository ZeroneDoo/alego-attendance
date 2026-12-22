<?php

namespace App\Http\Requests\Target;

use App\Models\TargetCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TargetCategoryRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'color' => ['required', 'regex:/^#[a-f0-9]{6}$/iD'],
            'icon' => ['required', Rule::in(TargetCategory::ICONS)],
        ];
    }
}
