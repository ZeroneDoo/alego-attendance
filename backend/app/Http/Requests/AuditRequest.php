<?php

namespace App\Http\Requests;

use App\UseCases\Audit\ListAudit;
use Illuminate\Validation\Rule;

final class AuditRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return ['page' => 'sometimes|integer|min:1|max:1000000', 'search' => 'nullable|string|max:100',
            'date' => 'nullable|date_format:Y-m-d', 'module' => ['nullable', 'string', Rule::in(ListAudit::modules())]];
    }
}
