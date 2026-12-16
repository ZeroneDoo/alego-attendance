<?php

namespace App\Http\Controllers\API\DailyReport;

use App\Classes\ApiResponseClass as Api;
use App\Http\Controllers\Controller;
use App\Http\Requests\DailyReport\ReportQueryRequest;
use App\Http\Requests\DailyReport\StoreDailyReportRequest;
use App\Http\Requests\DailyReport\UpdateDailyReportRequest;
use App\Interfaces\DailyReportRepositoryInterface;
use App\UseCases\DailyReport\DailyReportUseCase;
use Illuminate\Http\Request;

class DailyReportController extends Controller
{
    public function __construct(private DailyReportUseCase $useCase, private DailyReportRepositoryInterface $reports) {}

    public function today(Request $request)
    {
        return Api::sendResponse($this->useCase->today($request->user()), 'Laporan hari ini.');
    }

    public function index(ReportQueryRequest $request)
    {
        $f = $request->validated();
        $user = $request->user();
        $owner = $user->role === 'employee' ? $this->useCase->owner($user) : null;
        $q = $this->reports->reports($owner, $f)->orderByDesc('report_date')->orderByDesc('id');

        return Api::sendResponse($q->paginate($f['per_page'] ?? 15), 'Daftar laporan.');
    }

    public function show(Request $request, int $id)
    {
        $user = $request->user();
        $owner = $user->role === 'employee' ? $this->useCase->owner($user) : null;

        return Api::sendResponse($this->reports->reports($owner, ['account_status' => 'all'])->findOrFail($id), 'Detail laporan.');
    }

    public function store(StoreDailyReportRequest $request)
    {
        return Api::sendResponse($this->useCase->write($request->user(), $request->validated(), null), 'Laporan dibuat.', 201);
    }

    public function update(UpdateDailyReportRequest $request, int $id)
    {
        return Api::sendResponse($this->useCase->write($request->user(), $request->validated(), $id), 'Laporan diperbarui.');
    }

    public function monitoring(ReportQueryRequest $request)
    {
        return Api::sendResponse($this->useCase->monitor($request->validated()), 'Pemantauan laporan.');
    }
}
