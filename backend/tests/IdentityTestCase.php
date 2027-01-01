<?php

namespace Tests;

use Illuminate\Contracts\Console\Kernel;
use Tests\Support\IdentityEnvironment;

abstract class IdentityTestCase extends TestCase
{
    protected bool $mysql;

    public function createApplication()
    {
        $this->mysql = getenv('ALEGO_TEST_MYSQL') === '1';

        return IdentityEnvironment::boot(Kernel::class);
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('migrate', ['--no-interaction' => true])->assertSuccessful();
    }
}
