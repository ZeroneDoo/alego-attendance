<?php

namespace App\Classes;

use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class ApiResponseClass
{
    /**
     * Response sukses
     */
    public static function sendResponse($result, $message = 'Success', $code = 200)
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $result,
        ], $code);
    }

    /**
     * Response error
     */
    public static function sendError($message = 'Something went wrong', $code = 500, $errors = null)
    {
        $response = [
            'success' => false,
            'message' => $message,
        ];

        if (!empty($errors)) {
            $response['errors'] = $errors;
        }

        return response()->json($response, $code);
    }

    /**
     * Rollback transaksi database dan kirim response error
     */
    public static function rollback(Throwable $e, $message = 'Something went wrong! Process not completed', $code = 500)
    {
        if (DB::transactionLevel() > 0) {
            DB::rollBack();
        }

        self::throw($e, $message, $code);
    }

    /**
     * Log exception dan throw HttpResponseException
     */
    public static function throw(Throwable $e, $message = 'Something went wrong! Process not completed', $code = 500)
    {
        Log::error($message, [
            'exception' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine(),
        ]);

        throw new HttpResponseException(
            self::sendError($message, $code)
        );
    }
}
