<?php

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DailyBalanceResource extends JsonResource {
    public function toArray(Request $request): array {
        return [
            'id' => $this->id,
            'date' => $this->date,
            'amount' => (float) $this->amount,
            'sector' => new SectorResource($this->whenLoaded('sector')),
        ];
    }
}
