<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
    protected $table = 'clients';

    protected $fillable = [
        'name',
        'email',
        'phone',
        'address',
    ];

    public function accounts()
    {
        return $this->hasMany(Account::class, 'client_id');
    }
}
