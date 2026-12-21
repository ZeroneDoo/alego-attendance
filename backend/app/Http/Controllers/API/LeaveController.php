<?php

namespace App\Http\Controllers\API;

use App\Classes\ApiResponseClass;
use App\Http\Controllers\Controller;
use App\Http\Requests\Leave\LeaveRequest;
use App\Interfaces\LeaveRepositoryInterface;
use App\Services\LeaveAttachment;
use App\UseCases\ManageLeave;
use Illuminate\Http\Request;

class LeaveController extends Controller
{
    public function __construct(private LeaveRepositoryInterface $leaves, private ManageLeave $manage) {}

    public function index(LeaveRequest $request)
    {
        return ApiResponseClass::sendResponse($this->leaves->page($request->user(),$request->validated()), 'Daftar izin dan cuti.');
    }

    public function show(Request $request, int $id)
    {
        return ApiResponseClass::sendResponse($this->leaves->detail($request->user(),$id), 'Detail izin dan cuti.');
    }

    public function preview(LeaveRequest $request)
    {
        return ApiResponseClass::sendResponse($this->manage->preview($request->validated()), 'Perhitungan hari kerja.');
    }

    public function save(LeaveRequest $request, ?int $id = null)
    {
        $saved = $this->manage->execute($request->user(),$request->validated(),$id);

        return ApiResponseClass::sendResponse(['id'=>$saved], 'Data izin disimpan.', $id === null ? 201 : 200);
    }

    public function attachment(Request $request, int $id, LeaveAttachment $files)
    {
        $path = $this->leaves->find($request->user(),$id)->attachment;
        abort_unless($path,404);

        return $files->download($path);
    }
}
