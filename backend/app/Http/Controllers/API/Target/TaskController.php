<?php

namespace App\Http\Controllers\API\Target;

use App\Classes\ApiResponseClass as Api;
use App\Http\Controllers\Controller;
use App\Http\Requests\Target\TaskRequest;
use App\Interfaces\TargetRepositoryInterface;
use App\Interfaces\TaskRepositoryInterface;
use App\UseCases\Target\ManageTasks;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TaskController extends Controller
{
    public function __construct(private TargetRepositoryInterface $targets, private TaskRepositoryInterface $tasks) {}

    public function read(Request $request, int $target, ?int $task = null)
    {
        $request->validate(['page' => 'integer|min:1']);

        return DB::transaction(function () use ($request, $target, $task) {
            $scope = $this->targets->getById($request->user(), $target);

            return Api::sendResponse($this->tasks->read($scope, $task, $request->routeIs('tasks.trash.*')));
        });
    }

    public function labels(Request $request, int $target)
    {
        $scope = $this->targets->getById($request->user(), $target);

        return Api::sendResponse(['revision' => $scope->revision, 'labels' => $scope->labels()->orderBy('name')->get()]);
    }

    public function mutate(TaskRequest $request, ManageTasks $manage, int $target, ?int $item = null)
    {
        $operation = $request->operation();
        $result = $manage->execute($request->user(), $target, $item, $operation, $request->validated());

        return Api::sendResponse($result, 'Perubahan disimpan.', in_array($operation, ['create', 'duplicate', 'label'], true) ? 201 : 200);
    }
}
