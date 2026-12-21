<?php

namespace App\Http\Controllers\API\Data;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Http\Requests\Employee\StoreEmployeeRequest;
use App\Http\Requests\Employee\UpdateEmployeeRequest;
use App\Services\ActivityLogService;
use App\UseCases\Account\ManageAccounts;
use App\UseCases\Employee\GetAllEmployeesUseCase;
use App\UseCases\Employee\GetEmployeeDetailUseCase;
use App\UseCases\Employee\StoreEmployeeUseCase;
use App\UseCases\Employee\UpdateEmployeeUseCase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EmployeeController extends Controller
{
    public function __construct(
        protected GetAllEmployeesUseCase $getAllEmployees,
        protected StoreEmployeeUseCase $storeEmployee,
        protected GetEmployeeDetailUseCase $getEmployeeDetail,
        protected UpdateEmployeeUseCase $updateEmployee,
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return $this->getAllEmployees->execute($request->all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreEmployeeRequest $request)
    {
        return $this->storeEmployee->execute($request);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return $this->getEmployeeDetail->execute($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateEmployeeRequest $request, string $id)
    {
        return $this->updateEmployee->execute($request, $id);
    }

    public function lifecycle(Request $request, int $id, string $action, ActivityLogService $log, ManageAccounts $accounts)
    {
        return DB::transaction(function () use ($request, $id, $action, $log, $accounts) {
            $profile = $accounts->lockProfile($request->user(), (string) $id);
            $archive = $action === 'archive';
            if ((bool) $profile->archived_at !== $archive) {
                $before = $profile->only(['archived_at', 'archived_by']);
                $profile->update(['archived_at' => $archive ? now() : null, 'archived_by' => $archive ? $request->user()->id : null]);
                $accounts->profileStatusChanged($profile->user);
                $log->recordUpdated('employee.'.$action, $profile, $before, $profile->only(array_keys($before)));
            }

            return ApiResponseClass::sendResponse($profile->withoutRelations(), 'Status profil tersimpan.');
        });
    }
}
