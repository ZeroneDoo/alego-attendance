<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

class AttendanceGeocoder
{
    public function resolve(string $lat, string $lng): ?string
    {
        $url = config('services.attendance_geocoding.url');
        if (! $url) {
            return null;
        }

        try {
            $key = 'attendance:address:'.hash('sha256', "$url|$lat|$lng");
            $cached = Cache::get($key);
            if (is_string($cached)) {
                return $cached;
            }

            // Cache stores may round expiry down to whole seconds.
            $gate = 'attendance:nominatim:cooldown';
            if (! Cache::add($gate, true, 2)) {
                return null;
            }

            $response = Http::acceptJson()->withoutRedirecting()
                ->withUserAgent(config('services.attendance_geocoding.user_agent'))
                ->connectTimeout(1)->timeout(2)
                ->get($url, ['lat' => $lat, 'lon' => $lng, 'format' => 'jsonv2', 'accept-language' => 'id']);

            if ($response->status() === 429) {
                Cache::put($gate, true, max(60, (int) $response->header('Retry-After')));
            }
            $name = $response->ok() ? $response->json('display_name') : null;
            if (! is_string($name)) {
                return null;
            }

            $address = trim(preg_replace('/[\p{C}\s]+/u', ' ', $name));
            if ($address === '') {
                return null;
            }
            $address = mb_substr($address, 0, 500);
            Cache::put($key, $address, now()->addDay());

            return $address;
        } catch (Throwable) {
            // Never log provider exceptions containing GPS query parameters.
            return null;
        }
    }
}
