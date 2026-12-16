<?php

namespace App\Http\Requests\WorkSchedule;

use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Validator;

class UpdateWorkScheduleRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'start_time' => ['bail', 'required', 'string', 'date_format:H:i'],
            'end_time' => ['bail', 'required', 'string', 'date_format:H:i'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator) {
            if ($validator->errors()->isEmpty() && $this->input('end_time') <= $this->input('start_time')) {
                $validator->errors()->add('end_time', 'Jam selesai harus setelah jam mulai.');
            }
        }];
    }
}
