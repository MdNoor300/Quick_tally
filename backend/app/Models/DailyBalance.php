<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DailyBalance extends Model
{
    use HasFactory;

    protected $fillable = [
        'sector_id',
        'date',
        'amount',
    ];

    public function sector()
    {
        return $this->belongsTo(Sector::class);
    }
}
