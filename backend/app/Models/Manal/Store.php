<?php

namespace App\Models\Manal;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Oussama\Product;
use App\Models\Zahid\Shopper;
use App\Models\Zahid\Order;

class Store extends Model
{
    use HasFactory;

    protected $table = 'stores';

    protected $primaryKey = 'Id_stores';

    protected $fillable = [
        'seller_id',
        'Id_categories',
        'name',
        'slug',
        'city',
        'description',
        'logo_url',
        'banner_url',
        'theme_color',
        'shipping_policy',
        'return_policy',
        'contact_email',
        'contact_phone',
        'free_shipping_threshold',
        'visit_count',
    ];

    protected function casts(): array
    {
        return [
            'free_shipping_threshold' => 'decimal:2',
            'visit_count' => 'integer',
        ];
    }

    public function seller()
    {
        return $this->belongsTo(Seller::class, 'seller_id');
    }

    public function isOwnedBy(int $userId): bool
    {
        return (int) $this->seller?->user_id === $userId;
    }

    public function products()
    {
        return $this->hasMany(Product::class, 'Id_stores', 'Id_stores');
    }

    public function category()
    {
        return $this->belongsTo(Category::class, 'Id_categories', 'Id_categories');
    }

    public function shoppersWhoFollow()
    {
        return $this->belongsToMany(
            Shopper::class,
            'store_follows',
            'Id_stores',
            'user_id',
            'Id_stores',
            'user_id'
        );
    }

    public function orders()
    {
        return $this->hasMany(Order::class, 'store_id', 'Id_stores');
    }
}
