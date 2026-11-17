<?php

namespace App\Http\Controllers\API\Target;

use App\Http\Controllers\Controller;
use App\Http\Requests\Target\StoreTargetRequest;
use App\Http\Requests\Target\UpdateTargetRequest;
use App\UseCases\Target\{
    GetAllTargetsUseCase,
    StoreTargetUseCase,
    GetTargetDetailUseCase,
    UpdateTargetUseCase,
    DeleteTargetUseCase
};
use Illuminate\Http\Request;

class TargetController extends Controller
{
    public function __construct(
        protected GetAllTargetsUseCase $getAllTargets,
        protected StoreTargetUseCase $storeTarget,
        protected GetTargetDetailUseCase $getTargetDetail,
        protected UpdateTargetUseCase $updateTarget,
        protected DeleteTargetUseCase $deleteTarget,
    ) {}

    public function index(Request $request)
    {
        return $this->getAllTargets->execute($request);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTargetRequest $request)
    {
        return $this->storeTarget->execute($request);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return $this->getTargetDetail->execute($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTargetRequest $request, string $id)
    {
        return $this->updateTarget->execute($request, $id);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        return $this->deleteTarget->execute($id);
    }
}
