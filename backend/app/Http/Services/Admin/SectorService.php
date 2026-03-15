<?php

namespace App\Http\Services\Admin;

use App\Http\Resources\Admin\SectorResource;
use App\Http\Resources\Pagination\BasePaginationResource;
use App\Models\Sector;

class SectorService {
    public function index($request) {
        $sort_by = $request->sort_by ?? 'id';
        $dir = $request->dir ?? 'desc';
        $per_page = $request->per_page ?? $request->limit ?? PERPAGE_PAGINATION;

        $data = Sector::query();

        $data->when(!empty(request('search')), function ($q) use ($request) {
            return $q->where('name', 'ilike', '%' . $request->search . '%');
        });

        $data = $data->orderBy($sort_by, $dir)->paginate($per_page);
        $data = SectorResource::collection($data);

        return successResponse(__('Sectors fetched successfully.'), new BasePaginationResource($data));
    }

    public function store($request) {
        $data = [
            'name' => $request->name,
            'description' => $request->description,
            'status' => $request->status ?? 1,
        ];

        try {
            $sector = Sector::create($data);
            return successResponse(__('Sector created successfully'), new SectorResource($sector));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }

    public function update($request) {
        $sector = Sector::find($request->id);
        if (!$sector) {
            return errorResponse(__('Sector not found'));
        }

        $data = [
            'name' => $request->name,
            'description' => $request->description,
            'status' => $request->status ?? $sector->status,
        ];

        try {
            $sector->update($data);
            return successResponse(__('Sector updated successfully'), new SectorResource($sector));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }

    public function delete($request) {
        $sector = Sector::find($request->id);
        if (!$sector) {
            return errorResponse(__('Sector not found'));
        }

        try {
            $sector->delete();
            return successResponse(__('Sector deleted successfully'));
        } catch (\Exception $e) {
            return errorResponse($e->getMessage());
        }
    }
}
