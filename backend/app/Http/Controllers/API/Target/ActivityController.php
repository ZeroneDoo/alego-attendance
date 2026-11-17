<?php

namespace App\Http\Controllers\API\Target;

use App\Http\Controllers\Controller;
use App\Http\Requests\Activity\StoreActivityRequest;
use App\UseCases\Activity\{
    GetAllActivitiesUseCase,
    StoreActivityUseCase,
    GetActivityDetailUseCase,
    UpdateActivityUseCase,
    DeleteActivityUseCase
};
use Illuminate\Http\Request;

class ActivityController extends Controller
{
    public function __construct(
        protected GetAllActivitiesUseCase $getAllActivities,
        protected StoreActivityUseCase $storeActivity,
        protected GetActivityDetailUseCase $getActivityDetail,
        protected UpdateActivityUseCase $updateActivity,
        protected DeleteActivityUseCase $deleteActivity,
    ) {}

    public function index(Request $request)
    {
        return $this->getAllActivities->execute($request);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreActivityRequest $request)
    {
        return $this->storeActivity->execute($request);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return $this->getActivityDetail->execute($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        return $this->updateActivity->execute($request, $id);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id)
    {
        return $this->deleteActivity->execute($request, $id);
    }
}
