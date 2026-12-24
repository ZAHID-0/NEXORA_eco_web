<?php

namespace App\Models\Zahid;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'subtotal',
        'shipping_fee',
        'total',
        'country',
        'status',
        'tracking_number',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
