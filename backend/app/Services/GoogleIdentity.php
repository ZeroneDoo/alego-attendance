<?php

namespace App\Services;

use Firebase\JWT\JWK;
use Firebase\JWT\JWT;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use UnexpectedValueException;

final class GoogleIdentity
{
    public const JWKS = 'https://www.googleapis.com/oauth2/v3/certs';

    private function keys(): array
    {
        $keys = Cache::get('google.oidc.jwks');
        if (is_array($keys)) {
            return $keys;
        }

        return $this->refresh();
    }

    private function refresh(): array
    {
        // One fetch per rotation window, even for attacker-selected unknown key IDs.
        if (! Cache::add('google.oidc.fetch', true, 30)) {
            throw new UnexpectedValueException;
        }
        $response = Http::withoutRedirecting()->acceptJson()->timeout(5)->get(self::JWKS)->throw();
        $keys = array_values(array_filter($response->json('keys'), fn ($key) => ($key['kty'] ?? null) === 'RSA' && ($key['alg'] ?? null) === 'RS256' && ($key['use'] ?? null) === 'sig'
            && is_string($key['kid'] ?? null)));
        if (! $keys) {
            throw new UnexpectedValueException;
        }
        preg_match('/max-age=(\d+)/i', $response->header('Cache-Control'), $match);
        $ttl = min(3600, (int) ($match[1] ?? 300) - (int) $response->header('Age'));
        if ($ttl > 0) {
            Cache::put('google.oidc.jwks', $keys, $ttl);
        }

        return $keys;
    }

    public function verify(#[\SensitiveParameter] string $proof): array
    {
        $keys = $this->keys();
        try {
            $claims = JWT::decode($proof, JWK::parseKeySet(['keys' => $keys]));
        } catch (UnexpectedValueException $error) {
            // The untrusted header only determines whether to refresh the fixed Google URL.
            $header = JWT::jsonDecode(JWT::urlsafeB64Decode(explode('.', $proof)[0]));
            if (! is_string($header->kid ?? null) || in_array($header->kid, array_column($keys, 'kid'), true)) {
                throw $error;
            }
            $claims = JWT::decode($proof, JWK::parseKeySet(['keys' => $this->refresh()]));
        }
        $client = config('identity.client');
        $email = is_string($claims->email ?? null) ? strtolower(trim($claims->email)) : '';
        $workspace = is_string($claims->hd ?? null) && filter_var($claims->hd, FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME)
            && str_contains($claims->hd, '.');
        if (! in_array($claims->iss ?? null, ['accounts.google.com', 'https://accounts.google.com'], true)
            || ($claims->aud ?? null) !== $client || (property_exists($claims, 'azp') && $claims->azp !== $client)
            || ! is_int($claims->exp ?? null) || ! is_int($claims->iat ?? null)
            || $claims->exp <= time() || $claims->iat > time() || $claims->iat < time() - 600
            || ! is_string($claims->sub ?? null) || ! preg_match('/^[!-~]{1,255}$/D', $claims->sub)
            || ! is_string($claims->nonce ?? null) || strlen($claims->nonce) < 32
            || ($claims->email_verified ?? null) !== true || ! filter_var($email, FILTER_VALIDATE_EMAIL)
            || (! str_ends_with($email, '@gmail.com') && ! $workspace)) {
            throw new UnexpectedValueException;
        }

        return ['email' => $email, 'subject' => $claims->sub, 'nonce' => $claims->nonce, 'iat' => $claims->iat];
    }
}
