<?php

namespace App\UseCases\Target;

use App\Http\Resources\TargetResource;
use App\Interfaces\TargetRepositoryInterface;
use Illuminate\Http\Request;

class GetAllTargetsUseCase
{
    public function __construct(private TargetRepositoryInterface $repo) {}

    public function execute(Request $request, array $filters)
    {
        return $this->repo->index($request->user(), $filters)
            ->through(fn ($target) => (new TargetResource($target))->resolve($request));
    }
}
