<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SectorRequest;
use App\Http\Services\Admin\SectorService;
use Illuminate\Http\Request;

class SectorController extends Controller {
    private $sectorService;

    public function __construct(SectorService $sectorService) {
        $this->sectorService = $sectorService;
    }

    public function index(Request $request) {
        return $this->sectorService->index($request);
    }

    public function store(SectorRequest $request) {
        return $this->sectorService->store($request);
    }

    public function update(SectorRequest $request, $id) {
        $request->merge(['id' => $id]);
        return $this->sectorService->update($request);
    }

    public function delete(Request $request) {
        return $this->sectorService->delete($request);
    }
}
