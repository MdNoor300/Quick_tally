<?php

namespace App\Http\Requests\Admin;

use App\Traits\ApiValidationTrait;
use Illuminate\Foundation\Http\FormRequest;

class TransactionRequest extends FormRequest {
    use ApiValidationTrait;

    public function authorize(): bool { return true; }

    public function rules(): array {
        return [
            'date' => 'required|date',
            'type' => 'required|in:Income,Expense',
            'account_id' => 'nullable|exists:accounts,id',
            'credit_sector_id' => 'nullable|exists:sectors,id',
            'debit_sector_id' => 'nullable|exists:sectors,id',
            'amount' => 'required|numeric|min:0',
            'description' => 'nullable|string',
        ];
    }
}
