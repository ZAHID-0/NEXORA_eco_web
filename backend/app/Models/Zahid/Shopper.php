<?php

namespace App\Models\Zahid;

use App\Models\Manal\BagItem;
use Illuminate\Database\Eloquent\Model;
use App\Models\Oussama\Address;
use App\Models\Oussama\Product;
use App\Models\Manal\Store;
use App\Models\Manal\Review;

class Shopper extends Model
{
    protected $table = 'shoppers';

    public $timestamps = false;

    protected $fillable = ['user_id'];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function addresses()
    {
        return $this->hasMany(Address::class, 'user_id', 'user_id');
    }

    public function conversations()
    {
        return $this->hasMany(Conversation::class, 'user_id', 'user_id');
    }

    public function orders()
    {
        return $this->hasMany(Order::class, 'user_id', 'user_id');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class, 'Id_USER', 'user_id');
    }

    public function bagItems()
    {
        return $this->hasMany(BagItem::class);
    }

    public function likedProducts()
    {
        return $this->belongsToMany(
            Product::class,
            'product_likes',
            'user_id',
            'product_id',
            'user_id',
            'id'
        );
    }

    public function followedStores()
    {
        return $this->belongsToMany(
            Store::class,
            'store_follows',
            'user_id',
            'Id_stores',
            'user_id',
            'Id_stores'
        );
    }
}
