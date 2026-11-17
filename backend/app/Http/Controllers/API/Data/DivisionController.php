<?php

namespace App\Http\Controllers\API\Data;

use App\Http\Controllers\Controller;
use App\Http\Requests\Division\{
    StoreDivisionRequest,
    UpdateDivisionRequest
};
use App\UseCases\Division\{
    GetAllDivisionsUseCase,
    StoreDivisionUseCase,
    GetDivisionDetailUseCase,
    UpdateDivisionUseCase,
    DeleteDivisionUseCase
};
use Illuminate\Http\Request;

class DivisionController extends Controller
{
    public function __construct(
        protected GetAllDivisionsUseCase $getAllDivisions,
        protected StoreDivisionUseCase $storeDivision,
        protected GetDivisionDetailUseCase $getDivisionDetail,
        protected UpdateDivisionUseCase $updateDivision,
        protected DeleteDivisionUseCase $deleteDivision,
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return $this->getAllDivisions->execute(
            $request->validate([
                'search' => 'nullable|string|max:255',
                'status' => 'nullable|in:all,active,inactive',
                'page' => 'nullable|integer|min:1',
                'per_page' => 'nullable|integer|min:1|max:100',
            ])
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreDivisionRequest $request)
    {
        return $this->storeDivision->execute($request->validated());
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return $this->getDivisionDetail->execute($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateDivisionRequest $request, string $id)
    {
        return $this->updateDivision->execute($request, $id);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        return $this->deleteDivision->execute($id);
    }
}
