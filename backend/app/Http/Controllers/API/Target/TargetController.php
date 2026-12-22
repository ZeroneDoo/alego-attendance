<?php

namespace App\Http\Controllers\API\Target;

use App\Classes\ApiResponseClass as Api;
use App\Http\Controllers\Controller;
use App\Http\Requests\Target\StoreTargetRequest;
use App\Http\Requests\Target\TargetCategoryRequest;
use App\Http\Requests\Target\UpdateTargetRequest;
use App\Http\Resources\TargetResource;
use App\Interfaces\TargetRepositoryInterface;
use App\Models\Target;
use App\UseCases\Target\GetAllTargetsUseCase;
use App\UseCases\Target\GetTargetDetailUseCase;
use App\UseCases\Target\ManageTargets;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TargetController extends Controller
{
    public function __construct(private TargetRepositoryInterface $repo, private ManageTargets $manage) {}

    public function index(Request $request, GetAllTargetsUseCase $list)
    {
        $filters = $request->validate([
            'search' => 'nullable|string|max:255', 'archived' => 'boolean', 'page' => 'integer|min:1',
            'employee_id' => 'nullable|integer|min:1', 'category_id' => 'nullable|integer|min:1',
            'priority' => ['nullable', Rule::in(Target::PRIORITIES)], 'status' => ['nullable', Rule::in(Target::STATUSES)],
        ]);

        return Api::sendResponse($list->execute($request, $filters));
    }

    public function show(Request $request, GetTargetDetailUseCase $detail, int $id)
    {
        return Api::sendResponse(new TargetResource($detail->execute($request->user(), $id)));
    }

    public function cover(Request $request, GetTargetDetailUseCase $detail, int $id)
    {
        return $detail->cover($request->user(), $id);
    }

    public function store(StoreTargetRequest $request)
    {
        return Api::sendResponse($this->manage->save($request->user(), $request->validated()), 'Target dibuat.', 201);
    }

    public function update(UpdateTargetRequest $request, int $id)
    {
        return Api::sendResponse($this->manage->save($request->user(), $request->validated(), $id));
    }

    public function candidates(Request $request)
    {
        $request->validate(['search' => 'nullable|string|max:160', 'page' => 'integer|min:1']);

        return Api::sendResponse($this->repo->candidates($request->input('search') ?? ''));
    }

    public function categories(Request $request)
    {
        return Api::sendResponse($this->repo->categories($request->user()->role !== 'employee'));
    }

    public function saveCategory(TargetCategoryRequest $request, ?int $id = null)
    {
        return Api::sendResponse($this->manage->saveCategory($request->validated(), $id), 'Kategori disimpan.', $id ? 200 : 201);
    }

    public function lifecycle(Request $request, int $id, string $action)
    {
        $request->validate(['revision' => 'required|integer|min:1']);

        return Api::sendResponse($this->manage->lifecycle($request->user(), $id, $action, $request->integer('revision')));
    }

    public function categoryLifecycle(Request $request, int $id, string $action)
    {
        return Api::sendResponse($this->manage->lifecycle($request->user(),$id,$action,null));
    }
}
