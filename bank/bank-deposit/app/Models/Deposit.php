<?php
namespace App\Models;


use Illuminate\Database\Eloquent\Model;


class Deposit extends Model
{
    protected $table = 'deposits';

    protected $fillable = [
        'account_id',
        'amount',
        'currency',
        'status',
    ];

    public function account()
    {
        return $this->belongsTo(Account::class);
    }
}