<?php

namespace App\Models\Zahid;

use App\Models\Oussama\ProductVariant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BagItem extends Model
{
    use HasFactory;

    protected $table = 'bag_items';

    protected $fillable = [
        'user_id',
        'product_variant_id',
    ];

    public function shopper()
    {
        return $this->belongsTo(Shopper::class, 'user_id', 'user_id');
    }

    public function productVariant()
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
