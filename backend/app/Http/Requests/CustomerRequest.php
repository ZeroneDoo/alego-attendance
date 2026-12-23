<?php

namespace App\Http\Requests;

use App\Models\Customer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CustomerRequest extends FormRequest
{
    public const SOURCES = ['Instagram', 'WhatsApp', 'TikTok', 'Website', 'Referral', 'Kunjungan Langsung', 'Event', 'Lainnya'];

    protected function prepareForValidation(): void
    {
        $phone = $this->input('whatsapp');
        if (is_string($phone) && preg_match('/^\+?[\d\s().-]+$/D', $phone)) {
            $this->merge(['whatsapp' => Customer::phone($phone)]);
        }
    }

    public function rules(): array
    {
        $url = ['bail', 'nullable', 'string', 'max:2048', 'url:https', function ($key, $value, $fail) {
            $parts = parse_url($value);
            if (! $parts || empty($parts['host']) || isset($parts['user']) || preg_match('/[\\\\\s]/', $value)) {
                $fail('Gunakan tautan HTTPS yang valid tanpa kredensial.');

                return;
            }
            $host = strtolower($parts['host']);
            $domains = match ($key) {
                'instagram' => ['instagram.com'],
                'tiktok' => ['tiktok.com'],
                'facebook' => ['facebook.com', 'fb.com'],
                'maps_url' => ['maps.app.goo.gl', 'maps.google.com', 'maps.google.co.id', 'google.com', 'google.co.id', 'goo.gl'],
                default => [],
            };
            if ($key === 'maps_url') {
                $mapHost = preg_replace('/^www\./', '', $host);
                if (! in_array($mapHost, $domains, true) ||
                    (! str_starts_with($mapHost, 'maps.') && ! preg_match('~^/maps(/|$)~', $parts['path'] ?? ''))) {
                    $fail('Gunakan tautan Google Maps.');
                }
            } elseif ($domains && ! collect($domains)->contains(fn ($domain) => $host === $domain || str_ends_with($host, '.'.$domain))) {
                $fail('Domain media sosial tidak sesuai.');
            }
        }];

        return [
            'created_by' => 'missing', 'code' => 'missing', 'archived_at' => 'missing', 'archived_by' => 'missing',
            'name' => 'required|string|max:160', 'category_id' => 'required|integer|min:1',
            'status' => ['sometimes', Rule::in(['prospect', 'active', 'inactive'])],
            'source' => ['nullable', Rule::in(self::SOURCES)],
            'whatsapp' => ['nullable', 'string', 'regex:/^[1-9][0-9]{7,14}$/D'],
            'pic' => 'nullable|string|max:160', 'email' => 'nullable|email|max:254',
            'province' => 'nullable|string|max:120', 'city' => 'nullable|string|max:120',
            'address' => 'nullable|string|max:2000', 'notes' => 'nullable|string|max:5000',
            'logo' => ['bail', 'nullable', 'file', 'max:5120', 'image', 'mimes:jpg,jpeg,png,webp', function ($key, $file, $fail) {
                $image = @getimagesize($file->getRealPath());
                if (! $image || ! in_array($image[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
                    $fail('Isi gambar tidak valid.');
                }
            }],
            'instagram' => $url, 'tiktok' => $url, 'facebook' => $url, 'website' => $url, 'maps_url' => $url,
            'confirm_duplicate' => 'sometimes|boolean',
        ];
    }
}
