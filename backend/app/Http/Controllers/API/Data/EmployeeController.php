<?php

namespace App\Http\Controllers\API\Data;

use App\Http\Controllers\Controller;
use App\Http\Requests\Employee\{
    StoreEmployeeRequest,
    UpdateEmployeeRequest
};
use App\UseCases\Employee\{
    GetAllEmployeesUseCase,
    StoreEmployeeUseCase,
    GetEmployeeDetailUseCase,
    UpdateEmployeeUseCase,
    DeleteEmployeeUseCase
};
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function __construct(
        protected GetAllEmployeesUseCase $getAllEmployees,
        protected StoreEmployeeUseCase $storeEmployee,
        protected GetEmployeeDetailUseCase $getEmployeeDetail,
        protected UpdateEmployeeUseCase $updateEmployee,
        protected DeleteEmployeeUseCase $deleteEmployee,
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

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        return $this->deleteEmployee->execute($id);
    }
}
