<?php

namespace App\UseCases\Target;

use App\Interfaces\TargetRepositoryInterface;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

class GetTargetDetailUseCase
{
    public function __construct(private TargetRepositoryInterface $repo) {}

    public function execute(User $actor, int $id)
    {
        return $this->repo->getById($actor, $id);
    }

    public function cover(User $actor, int $id)
    {
        $path = $this->execute($actor, $id)->cover_path;
        $disk = Storage::disk('local');
        abort_unless($path && $disk->exists($path), 404);

        return $disk->response($path, null, ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff']);
    }
}
