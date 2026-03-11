<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'date',
        'credit_sector_id',
        'debit_sector_id',
        'amount',
        'description',
    ];

    public function creditSector()
    {
        return $this->belongsTo(Sector::class, 'credit_sector_id');
    }

    public function debitSector()
    {
        return $this->belongsTo(Sector::class, 'debit_sector_id');
    }
}
