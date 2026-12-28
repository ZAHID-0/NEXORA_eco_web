<?php

namespace App\Models\Zahid;

use Illuminate\Database\Eloquent\Model;
use App\Models\Oussama\OrderItem;
use App\Models\Oussama\Payment;
use App\Models\Manal\Store;

class Order extends Model
{
    protected $fillable = [
        'user_id',
        'store_id',
        'subtotal',
        'shipping_fee',
        'total',
        'country',
        'shipping_name',
        'shipping_street',
        'shipping_city',
        'shipping_postal_code',
        'status',
        'tracking_number',
    ];

    public function shopper()
    {
        return $this->belongsTo(Shopper::class, 'user_id', 'user_id');
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class, 'order_id');
    }

    public function payments()
    {
        return $this->hasMany(Payment::class, 'order_id');
    }

    public function store()
    {
        return $this->belongsTo(Store::class, 'store_id', 'Id_stores');
    }
}
