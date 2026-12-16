<?php

namespace App\Http\Requests\DailyReport;

use App\Http\Requests\ApiFormRequest;

class NoteRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['note' => ['bail', 'required', 'string', 'max:5000', 'regex:/\S/u']];
    }
}
