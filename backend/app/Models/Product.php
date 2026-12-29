<?php

namespace App\Models;

use App\Models\Category;
use App\Models\Store;
use App\Models\Review;
use App\Models\Shopper;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $table = 'products';

    protected $fillable = [
        'Id_stores',
        'Id_categories',
        'name',
        'description',
        'price',
        'old_price',
        'stock',
        'image_url',
        'label',
        'status',
    ];

    public function store()
    {
        return $this->belongsTo(Store::class, 'Id_stores', 'Id_stores');
    }

    public function category()
    {
        return $this->belongsTo(Category::class, 'Id_categories', 'Id_categories');
    }

    public function variants()
    {
        return $this->hasMany(ProductVariant::class, 'product_id');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class, 'Id_products');
    }

    public function shoppersWhoLike()
    {
        return $this->belongsToMany(
            Shopper::class,
            'product_likes',
            'product_id',
            'user_id',
            'id',
            'user_id'
        );
    }
}
