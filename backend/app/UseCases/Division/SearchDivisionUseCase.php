<?php

namespace App\UseCases\Division;

use App\Interfaces\DivisionRepositoryInterface;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;

class SearchDivisionUseCase
{
    public function __construct(
        protected DivisionRepositoryInterface $divisionRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function execute(Request $request)
    {
        // Add implementation if search method exists in repository, otherwise keep as is or delegate
        return $this->divisionRepository->index(10);
    }
}
