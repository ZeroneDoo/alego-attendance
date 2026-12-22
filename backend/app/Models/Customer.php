<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Customer extends Model
{
    protected $hidden = ['logo_path', 'name_key'];

    protected $appends = ['has_logo'];

    public static function phone(string $value): string
    {
        $digits = preg_replace('/\D/', '', $value);

        return match (true) {
            str_starts_with($digits, '0') => '62'.substr($digits, 1),
            str_starts_with($digits, '8') && ! str_starts_with(trim($value), '+') => '62'.$digits,
            default => $digits,
        };
    }

    public function getHasLogoAttribute(): bool
    {
        return $this->logo_path !== null;
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(CustomerCategory::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
