<?php

namespace App\Http\Resources\Pagination;

use Illuminate\Http\Resources\Json\JsonResource;

class BasePaginationResource extends JsonResource
{
    private $pagination;

    public function __construct($resource)
    {
        $this->pagination = [
            'from'         => ($resource->currentPage() - 1) * $resource->perPage() + 1,
            'to'           => ($resource->currentPage() - 1) * $resource->perPage() + $resource->count(),
            'current_page' => $resource->currentPage(),
            'per_page'     => $resource->perPage(),
            'total'        => $resource->total(),
            'total_page'   => ceil($resource->total() / $resource->perPage())
        ];
        $resource = $resource->getCollection();
        parent::__construct($resource);
    }

    public function toArray($request)
    {
        return [
            'docs' => $this->resource,
            'page' => $this->pagination['current_page'],
            'limit' => $this->pagination['per_page'],
            'totalDocs' => $this->pagination['total'],
            'totalPages' => $this->pagination['total_page'],
        ];
    }
}
