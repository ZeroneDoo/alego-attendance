<?php

namespace App\UseCases\Target;

use App\Interfaces\TargetRepositoryInterface;
use App\Models\Target;
use App\Models\TargetCategory;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ManageTargets
{
    public function __construct(private TargetRepositoryInterface $repo, private ActivityLogService $audit) {}

    private function locked(User $actor, int $id, int $revision): Target
    {
        $target = $this->repo->getById($actor, $id, true);
        abort_if($actor->role === 'employee' && $target->created_by != $actor->id, 403);
        abort_if($revision != (int) $target->revision, 409, 'Target telah berubah. Muat ulang sebelum menyimpan.');

        return $target;
    }

    private function cleanup(?string $path): void
    {
        if (! $path) {
            return;
        }
        try {
            if (! Storage::disk('local')->delete($path)) {
                throw new \RuntimeException('Pembersihan sampul gagal.');
            }
        } catch (\Throwable $error) {
            report($error);
        }
    }

    public function save(User $actor, array $data, ?int $id = null): array
    {
        $new = $old = null;
        try {
            $result = DB::transaction(function () use ($actor, $id, $data, &$new, &$old) {
                $target = $id ? $this->locked($actor, $id, $data['revision']) : new Target;
                abort_if($target->archived_at, 409, 'Pulihkan Target sebelum mengedit.');
                if ($id) {
                    $start = $data['start_date'] ?? $target->start_date->toDateString();
                    $end = array_key_exists('end_date', $data) ? $data['end_date'] : $target->end_date?->toDateString();
                    if ($end && $end < $start) {
                        throw ValidationException::withMessages(['end_date' => 'Tenggat mendahului tanggal mulai.']);
                    }
                }
                if (! $id) {
                    $target->created_by = $actor->id;
                    $target->code = 'TGT-'.Str::upper((string) Str::ulid());
                }
                $members = $data['employee_ids'] ?? null;
                $file = $data['cover'] ?? null;
                unset($data['employee_ids'],$data['cover']);
                $data['revision'] = $id ? $target->revision + 1 : 1;
                if ($file) {
                    $old = $target->cover_path;
                    $new = $file->store('target-covers', 'local');
                    if (! $new) {
                        throw new \RuntimeException('Sampul gagal disimpan.');
                    }
                    $data['cover_path'] = $new;
                }
                $this->repo->save($target, $data);
                $changes = [];
                if ($members !== null || ! $id) {
                    $ids = array_map('intval', $members ?? []);
                    if (! $id && $actor->role === 'employee' && ! in_array($actor->employee->id, $ids, true)) {
                        $ids[] = $actor->employee->id;
                    }
                    $changes = $this->repo->syncMembers($target, $ids, $actor);
                }
                if (! $id || array_filter($changes) || array_diff_key($target->getChanges(), ['revision'=>true, 'updated_at'=>true])) {
                    $this->audit->record($id ? 'target.updated' : 'target.created', $target, $changes);
                }

                return ['id' => $target->id, 'revision' => $target->revision];
            });
        } catch (\Throwable $e) {
            $this->cleanup($new ?: null);
            throw $e;
        }
        $this->cleanup($old);

        return $result;
    }

    public function saveCategory(array $data, ?int $id): array
    {
        try {
            return DB::transaction(function () use ($data, $id) {
                $category = $id ? $this->repo->category($id) : new TargetCategory;
                abort_if($category->archived_at, 409, 'Pulihkan kategori terlebih dahulu.');
                $data['name_key'] = Str::lower(Str::squish($data['name']));
                $category->forceFill($data)->saveOrFail();
                if ($category->wasRecentlyCreated || array_diff_key($category->getChanges(), ['updated_at' => true])) {
                    $this->audit->record($id ? 'target_category.updated' : 'target_category.created', $category);
                }

                return ['id' => $category->id];
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['name' => 'Nama kategori sudah digunakan.']);
        }
    }

    public function lifecycle(User $actor, int $id, string $action, ?int $revision): array
    {
        return DB::transaction(function () use ($actor, $id, $action, $revision) {
            $category = $revision === null;
            $restore = $action === 'restore';
            if ($restore || $category) {
                abort_unless(in_array($actor->role, ['admin', 'super_admin'], true), 403);
            }
            $record = $category ? $this->repo->category($id) : $this->locked($actor, $id, $revision);
            if ((bool) $record->archived_at === $restore) {
                $record->archived_at = $restore ? null : now();
                $record->archived_by = $restore ? null : $actor->id;
                if (! $category) {
                    $record->revision++;
                }
                $record->saveOrFail();
                $this->audit->record(($category ? 'target_category.' : 'target.').$action.'d',$record);
            }

            return ['id' => $id];
        });
    }
}
