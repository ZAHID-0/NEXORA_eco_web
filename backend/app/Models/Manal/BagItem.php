<?php

namespace App\Models\Manal;

use App\Models\Oussama\ProductVariant;
use App\Models\Zahid\Shopper;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BagItem extends Model
{
    use HasFactory;

    protected $table = 'bag_items';

    protected $fillable = [
        'shopper_id',
        'product_variant_id',
        'quantity',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
        ];
    }

    public function shopper()
    {
        return $this->belongsTo(Shopper::class);
    }

    public function productVariant()
    {
        return $this->belongsTo(ProductVariant::class, 'product_variant_id');
    }
}
