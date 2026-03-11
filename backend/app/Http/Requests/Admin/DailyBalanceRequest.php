<?php

namespace App\Http\Requests\Admin;

use App\Traits\ApiValidationTrait;
use Illuminate\Foundation\Http\FormRequest;

class DailyBalanceRequest extends FormRequest {
    use ApiValidationTrait;

    public function authorize(): bool { return true; }

    public function rules(): array {
        return [
            'sector_id' => 'required|exists:sectors,id',
            'date' => 'required|date',
            'amount' => 'required|numeric',
        ];
    }
}
