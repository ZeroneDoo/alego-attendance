<?php

namespace App\Repositories;

use App\Interfaces\CustomerRepositoryInterface;
use App\Models\Customer;
use App\Models\CustomerCategory;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class CustomerRepository implements CustomerRepositoryInterface
{
    public function listing(array $filters): array
    {
        $query = Customer::query();
        if ($filters['archived'] ?? false) {
            $query->whereNotNull('archived_at');
        } else {
            $query->whereNull('archived_at');
        }
        foreach (['category_id', 'source', 'status'] as $key) {
            if (isset($filters[$key])) {
                $query->where($key, $filters[$key]);
            }
        }
        if (($search = $filters['search'] ?? null) !== null) {
            $query->where(function ($q) use ($search) {
                foreach (['code', 'name', 'pic'] as $col) {
                    $q->orWhere($col, 'like', "%$search%");
                }
                if (preg_match('/^\+?[\d\s().-]+$/D', $search) && ($number = Customer::phone($search)) !== '') {
                    $q->orWhere('whatsapp', 'like', "%$number%");
                }
            });
        }
        $summary = (clone $query)->selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status')->all();
        $summary['total'] = array_sum($summary);
        $records = $query->with(['category:id,name,archived_at', 'creator:id,name'])->latest('id')->paginate(10);

        return compact('summary', 'records');
    }

    public function categories(bool $includeArchived): array
    {
        return CustomerCategory::query()->when(! $includeArchived, fn ($q) => $q->whereNull('archived_at'))
            ->orderBy('name')->get()->all();
    }

    public function customer(int $id, User $actor, bool $lock = false): Customer
    {
        return Customer::query()->when($actor->role === 'employee', fn ($q) => $q->whereNull('archived_at'))
            ->when($lock, fn ($q) => $q->lockForUpdate(), fn ($q) => $q->with(['category:id,name,archived_at', 'creator:id,name']))
            ->findOrFail($id);
    }

    public function category(int $id): CustomerCategory
    {
        return CustomerCategory::lockForUpdate()->findOrFail($id);
    }

    public function duplicates(Customer $customer): array
    {
        return Customer::whereNull('archived_at')->when($customer->exists, fn ($q) => $q->whereKeyNot($customer->id))
            ->where(function ($q) use ($customer) {
                $q->where('name_key', $customer->name_key);
                if ($customer->whatsapp) {
                    $q->orWhere('whatsapp', $customer->whatsapp);
                }
            })->limit(10)->get(['id', 'code', 'name'])->map->only(['id', 'code', 'name'])->all();
    }

    public function save(Model $record): void
    {
        $record->saveOrFail();
    }
}
