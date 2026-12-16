<?php

namespace App\Http\Controllers\API\DailyReport;

use App\Classes\ApiResponseClass as Api;
use App\Http\Controllers\Controller;
use App\Http\Requests\DailyReport\NoteRequest;
use App\Http\Requests\DailyReport\ReportQueryRequest;
use App\UseCases\DailyReport\ReportNoteUseCase;
use Illuminate\Http\Request;

class ReportNoteController extends Controller
{
    public function __construct(private ReportNoteUseCase $notes) {}

    public function index(ReportQueryRequest $request, int $id)
    {
        return Api::sendResponse($this->notes->listing($request->user(), $id, $request->validated('per_page', 15)), 'Catatan laporan.');
    }

    public function store(NoteRequest $request, int $id)
    {
        return Api::sendResponse($this->notes->write($request->user(), $id, null, $request->validated('note')), 'Catatan dibuat.', 201);
    }

    public function update(NoteRequest $request, int $id, int $noteId)
    {
        return Api::sendResponse($this->notes->write($request->user(), $id, $noteId, $request->validated('note')), 'Catatan diperbarui.');
    }

    public function destroy(Request $request, int $id, int $noteId)
    {
        $this->notes->write($request->user(), $id, $noteId, null);

        return Api::sendResponse(null,'Catatan dihapus.');
    }
}
