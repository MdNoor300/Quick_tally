<?php

namespace App\Http\Requests\Admin;

use App\Traits\ApiValidationTrait;
use Illuminate\Foundation\Http\FormRequest;

class SectorRequest extends FormRequest {
    use ApiValidationTrait;

    public function authorize(): bool { return true; }

    public function rules(): array {
        return [
            'name' => 'required|string|max:255',
            'type' => 'required|in:asset,income,expense',
            'status' => 'nullable|boolean',
        ];
    }
}
