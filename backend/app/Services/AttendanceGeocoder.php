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
            $url = rtrim(trim($url), '/');
            $host = strtolower(rtrim((string) parse_url($url, PHP_URL_HOST), '.'));
            if (!$host || ($host === 'nominatim.openstreetmap.org' && !app()->environment('testing'))) {
                return null;
            }
            if (!parse_url($url, PHP_URL_PATH) && !str_contains($url, '?')) {
                $url .= '/reverse';
            }
            $lat = number_format((float) $lat, 5, '.', '');
            $lng = number_format((float) $lng, 5, '.', '');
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
                ->get($url, ['lat' => $lat, 'lon' => $lng, 'format' => 'jsonv2', 'addressdetails' => 1, 'accept-language' => 'id']);

            if ($response->status() === 429) {
                Cache::put($gate, true, max(60, (int) $response->header('Retry-After')));
            }
            $payload = $response->ok() ? $response->json() : null;
            if (!is_array($payload) || isset($payload['error'])) {
                return null;
            }

            $fields = ['road', 'pedestrian', 'neighbourhood', 'village', 'suburb', 'city_district',
                'town', 'city', 'county', 'state'];
            $parts = $this->segments(array_map(fn ($field) => $payload['address'][$field] ?? null, $fields));
            if (count($parts) < 2 && is_string($payload['display_name'] ?? null)) {
                $parts = $this->segments(explode(',', $payload['display_name'])) ?: $parts;
            }
            $address = implode(', ', $parts);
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
    private function segments(array $values): array
    {
        $parts = [];
        foreach ($values as $value) {
            if (is_string($value)) {
                $part = trim(preg_replace('/[\p{C}\s]+/u', ' ', $value), ' ,');
                if ($part !== '') {
                    $parts[mb_strtolower($part)] ??= $part;
                }
            }
        }
        return array_values($parts);
    }
}
