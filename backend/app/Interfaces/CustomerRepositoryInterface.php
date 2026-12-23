<?php

namespace App\Interfaces;

use App\Models\Customer;
use App\Models\CustomerCategory;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

interface CustomerRepositoryInterface
{
    public function listing(array $filters): array;

    public function categories(bool $includeArchived): array;

    public function customer(int $id, User $actor, bool $lock = false): Customer;

    public function category(int $id): CustomerCategory;

    public function duplicates(Customer $customer): array;

    public function save(Model $record): void;
}
