<?php

namespace App\Http\Controllers\API;

use App\Classes\ApiResponseClass as Api;
use App\Http\Requests\MonitoringRequest;
use App\Interfaces\MonitoringRepositoryInterface;
use App\Services\Monitoring\Health;
use App\Services\Monitoring\Metrics;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Throwable;

final class MonitoringController
{
    public function read(MonitoringRequest $request, string $section, MonitoringRepositoryInterface $repo, Health $health)
    {
        try {
            $data = $section === 'health' ? $health->read() : $repo->report($section, $request->validated());

            return Api::sendResponse($data)->header('Cache-Control', 'private, no-store');
        } catch (ValidationException $e) {
            return Api::sendError('Rentang tanggal tidak valid.', 422, $e->errors());
        } catch (Throwable) {
            return Api::sendError('Pemantauan belum tersedia.', 503);
        }
    }

    public function view(Request $request, Metrics $metrics)
    {
        $metrics->view($request->user());

        return response()->noContent()->header('Cache-Control', 'private, no-store');
    }
}
