<?php

namespace App\Http\Controllers\API;

use App\Classes\ApiResponseClass as Api;
use App\Http\Requests\AuditRequest;
use App\Interfaces\AuditRepositoryInterface;
use App\UseCases\Audit\ListAudit;

final class AuditController
{
    public function __invoke(AuditRequest $request, ListAudit $list, AuditRepositoryInterface $repo)
    {
        return Api::sendResponse($list->execute($repo, $request->validated()))->header('Cache-Control', 'private, no-store');
    }
}
