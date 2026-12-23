<?php

namespace App\Http\Requests\WorkSchedule;

use Illuminate\Foundation\Http\FormRequest;

class CalendarRequest extends FormRequest
{
    public function rules(): array
    {
        if ($this->isMethod('put')) {
            return ['days' => 'required|array|list|min:1|max:7', 'days.*' => 'integer|distinct|between:1,7'];
        }
        if ($this->isMethod('get') || $this->isMethod('head')) {
            return $this->is('*/holidays') ? ['year' => 'required|integer|between:1000,9999'] : [];
        }

        return [
            'name' => 'required|string|max:120',
            'date' => 'required|date_format:Y-m-d|before_or_equal:9999-12-31',
            'description' => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama hari libur wajib diisi.',
            'name.max' => 'Nama hari libur maksimal 120 karakter.',
            'description.max' => 'Deskripsi maksimal 500 karakter.',
            'date.required' => 'Tanggal wajib diisi.',
            'date.date_format' => 'Tanggal tidak valid.',
            'days.required' => 'Pilih minimal satu hari kerja.',
        ];
    }
}
