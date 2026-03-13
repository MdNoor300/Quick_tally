<?php

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransactionResource extends JsonResource {
    public function toArray(Request $request): array {
        return [
            'id' => $this->id,
            'date' => $this->date,
            'type' => $this->type,
            'amount' => (float) $this->amount,
            'description' => $this->description,
            'account_id' => $this->account_id,
            'account' => $this->whenLoaded('account'),
            'credit_sector' => new SectorResource($this->whenLoaded('creditSector')),
            'debit_sector' => new SectorResource($this->whenLoaded('debitSector')),
        ];
    }
}
