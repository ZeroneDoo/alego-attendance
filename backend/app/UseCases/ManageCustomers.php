<?php

namespace App\UseCases;

use App\Interfaces\CustomerRepositoryInterface;
use App\Models\Customer;
use App\Models\CustomerCategory;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ManageCustomers
{
    public function __construct(private CustomerRepositoryInterface $repo, private ActivityLogService $audit) {}

    private function editable(Customer $customer, User $actor): void
    {
        abort_unless(in_array($actor->role, ['admin', 'super_admin'], true) ||
            ($actor->role === 'employee' && (int) $customer->created_by === $actor->id), 403);
    }

    private function cleanup(?string $path): void
    {
        if (! $path) {
            return;
        }
        try {
            if (! Storage::disk('local')->delete($path)) {
                throw new \RuntimeException('Pembersihan logo gagal.');
            }
        } catch (\Throwable $error) {
            report($error);
        }
    }

    public function saveCustomer(User $actor, array $data, ?int $id): array
    {
        $upload = $data['logo'] ?? null;
        $confirmed = (bool) ($data['confirm_duplicate'] ?? false);
        unset($data['logo'],$data['confirm_duplicate']);
        $new = $old = null;
        try {
            $result = DB::transaction(function () use ($actor, $id, $data, $confirmed, $upload, &$new, &$old) {
                $customer = $id ? $this->repo->customer($id, $actor, true) : new Customer;
                if ($id) {
                    $this->editable($customer, $actor);
                    abort_if($customer->archived_at, 409, 'Pulihkan pelanggan sebelum mengedit.');
                } else {
                    $customer->created_by = $actor->id;
                    $customer->code = 'PLG-'.Str::upper((string) Str::ulid());
                }
                $category = $this->repo->category($data['category_id']);
                if ($category->archived_at && $customer->category_id != $category->id) {
                    throw ValidationException::withMessages(['category_id' => 'Kategori sudah diarsipkan.']);
                }
                $customer->forceFill($data);
                $customer->name_key = Str::lower(Str::squish($customer->name));
                if (! $confirmed && ($matches = $this->repo->duplicates($customer))) {
                    return ['duplicates' => $matches];
                }
                if ($upload instanceof UploadedFile) {
                    $old = $customer->logo_path;
                    $new = $upload->store('customer-logos', 'local');
                    if (! $new) {
                        throw new \RuntimeException('Logo gagal disimpan.');
                    }
                    $customer->logo_path = $new;
                }
                $this->repo->save($customer);
                if ($customer->wasRecentlyCreated || array_diff_key($customer->getChanges(), ['updated_at' => true])) {
                    $this->audit->record($id ? 'customer.updated' : 'customer.created', $customer);
                }

                return ['id' => $customer->id];
            });
        } catch (\Throwable $error) {
            $this->cleanup($new ?: null);
            throw $error;
        }
        $this->cleanup($old);

        return $result;
    }

    public function saveCategory(array $data, ?int $id): array
    {
        try {
            return DB::transaction(function () use ($data, $id) {
                $category = $id ? $this->repo->category($id) : new CustomerCategory;
                abort_if($category->archived_at, 409, 'Pulihkan kategori terlebih dahulu.');
                $category->forceFill($data);
                $this->repo->save($category);
                if ($category->wasRecentlyCreated || array_diff_key($category->getChanges(), ['updated_at' => true])) {
                    $this->audit->record($id ? 'customer_category.updated' : 'customer_category.created', $category);
                }

                return ['id' => $category->id];
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['name' => 'Nama kategori sudah digunakan.']);
        }
    }

    public function lifecycle(User $actor, int $id, string $action, bool $category): array
    {
        return DB::transaction(function () use ($actor, $id, $action, $category) {
            $restore = $action === 'restore';
            if ($category || $restore) {
                abort_unless(in_array($actor->role, ['admin', 'super_admin'], true), 403);
            }
            $record = $category ? $this->repo->category($id) : $this->repo->customer($id, $actor, true);
            if (! $category) {
                $this->editable($record, $actor);
            }
            if ((bool) $record->archived_at === $restore) {
                $record->archived_at = $restore ? null : now();
                $record->archived_by = $restore ? null : $actor->id;
                $this->repo->save($record);
                $this->audit->record(($category ? 'customer_category.' : 'customer.').$action.'d', $record);
            }

            return ['id' => $id];
        });
    }
}
