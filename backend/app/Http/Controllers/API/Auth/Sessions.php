<?php

namespace App\Http\Controllers\API\Auth;

use App\Classes\ApiResponseClass as Api;
use App\Services\ApplicationSessions;
use Illuminate\Http\Request;

final class Sessions
{
    public function __invoke(Request $request, ApplicationSessions $sessions)
    {
        $target = $request->isMethod('post')
            ? $request->validate(['target' => ['required', 'string', 'regex:/^(?:others|[1-9][0-9]{0,17})$/D']])['target']
            : null;

        return Api::sendResponse($sessions->manage($request->user(), $target), 'Sesi perangkat.')
            ->header('Cache-Control', 'private, no-store');
    }
}
