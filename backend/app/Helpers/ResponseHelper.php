<?php

if (!defined('PERPAGE_PAGINATION')) {
    define('PERPAGE_PAGINATION', 10);
}

if (!function_exists('successResponse')) {
    function successResponse($message, $data = null)
    {
        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $data
        ]);
    }
}

if (!function_exists('errorResponse')) {
    function errorResponse($message, $data = null, $code = 400)
    {
        return response()->json([
            'status' => false,
            'message' => $message,
            'data' => $data
        ], $code);
    }
}
