<?php

namespace App\Http\Controllers\API\Target;

use App\Classes\ApiResponseClass as Api;
use App\Http\Requests\Target\AnalyticsRequest;
use App\UseCases\Crm\GetCrmAnalytics;

class AnalyticsController
{
    public function __invoke(AnalyticsRequest $request, GetCrmAnalytics $analytics, string $section)
    {
        return Api::sendResponse($analytics->execute($request->user(), $section, $request->validated()));
    }
}
