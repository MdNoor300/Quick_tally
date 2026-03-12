<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$service = app(App\Http\Services\Admin\TransactionService::class);
$request = new Illuminate\Http\Request();
$res = $service->getDailyWorksheetData($request);
var_dump($res);
