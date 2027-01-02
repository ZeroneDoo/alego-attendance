<?php

namespace App\Repositories;

use App\Interfaces\DivisionRepositoryInterface;
use App\Models\Division;

class DivisionRepository implements DivisionRepositoryInterface
{
    public function index(array $params = [])
    {
        return Division::query()
            ->when(!empty($params['search']), function ($query) use ($params) {
                $search = $params['search'];

                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->when(
                isset($params['status']) && $params['status'] !== 'all',
                fn($query) => $query->where(
                    'is_active',
                    $params['status'] === 'active'
                )
            )
            ->latest()
            ->paginate($params['per_page'] ?? 10);
    }

    public function getById(string $id, bool $lock = false)
    {
        return Division::when($lock, fn ($query) => $query->lockForUpdate())->findOrFail($id);
    }

    public function store(array $data)
    {
        return Division::create($data);
    }

    public function update(array $data, string $id)
    {
        // Ambil data division yang lama
        $division = $this->getById($id);

        // Isi model dengan data baru, tetapi belum disimpan ke database
        $division->fill($data);

        if (!$division->isDirty()) {
            return $division;
        }

        // dd($data);
        // Simpan jika ada perubahan
        $division->save();

        return $division;
    }

    public function delete(string $id)
    {
        Division::destroy($id);
    }
}
