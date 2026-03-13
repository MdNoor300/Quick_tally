<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sector extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'status',
    ];

    public function dailyBalances()
    {
        return $this->hasMany(DailyBalance::class);
    }

    public function creditTransactions()
    {
        return $this->hasMany(Transaction::class, 'credit_sector_id');
    }

    public function debitTransactions()
    {
        return $this->hasMany(Transaction::class, 'debit_sector_id');
    }
}
