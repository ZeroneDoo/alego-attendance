<?php

namespace App\Http\Requests;

use App\Models\User;
use App\Services\IdentityMode;
use Illuminate\Validation\Rule;

class AccountRequest extends ApiFormRequest
{
    public function rules(): array
    {
        $role = Rule::in(User::ROLES);
        $identity = ['name' => 'required|string|max:100', 'email' => ['required', 'email', 'max:100']];

        return match ($this->route()->getActionMethod()) {
            'index' => ['search' => 'nullable|string|max:100', 'page' => 'integer|min:1', 'per_page' => 'integer|min:1|max:50', 'role' => [$role], 'status' => 'in:active,inactive'],
            'store' => $identity + ['role' => ['required', $role]] + (in_array(IdentityMode::mode(), ['hybrid','google'], true) ? [] : ['password' => ['required', 'string', 'ascii', 'min:16', 'max:72']]),
            'update' => ['name' => $identity['name']],
            'transition' => match ($this->route('action')) {
                'role' => ['role' => ['required', $role]] + (IdentityMode::hybrid()?['confirm'=>'required|accepted']:[]),
                'identity' => ['email' => $identity['email'], 'confirm' => 'required|accepted'],
                'unlink' => ['confirm' => 'required|accepted'],
                default => [],
            },
            default => [],
        };
    }

    public function after(): array
    {
        return [function ($validator) {
            if (array_diff($this->keys(), array_keys($this->rules()))) {
                $validator->errors()->add('account', 'Bidang tidak diizinkan.');
            }
        }];
    }
}
