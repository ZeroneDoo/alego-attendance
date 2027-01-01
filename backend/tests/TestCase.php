<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    public function createApplication()
    {
        if (getenv('ALEGO_TEST_SQLITE') !== '1') {
            return parent::createApplication();
        }
        if (getenv('ALEGO_TEST_MYSQL') === '1' || getenv('QA53')) {
            throw new \RuntimeException('Conflicting test database overrides.');
        }

        return Support\IdentityEnvironment::boot(\Illuminate\Contracts\Console\Kernel::class);
    }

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
