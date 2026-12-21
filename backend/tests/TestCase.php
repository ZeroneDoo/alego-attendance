<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['identity.mode' => 'credentials', 'identity.exchange' => bin2hex(random_bytes(32))]);
        $this->withHeaders(['X-Alego-Exchange' => config('identity.exchange'), 'X-Alego-Mode' => 'credentials']);
    }

    protected function loginToken(array $credentials): string
    {
        $session = $this->postJson('/api/auth/login', $credentials)->assertOk()->json('data.sid');

        return $this->postJson('/api/internal/auth/session', ['sid' => $session])->assertOk()->json('data.token');
    }
}
