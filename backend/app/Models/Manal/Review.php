<?php

namespace App\Models\Manal;

use App\Models\Zahid\Shopper;
use App\Models\Oussama\Product;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    use HasFactory;

    protected $table = 'reviews';

    protected $primaryKey = 'Id_reviews';

    protected $fillable = [
        'rating',
        'comment',
        'Id_products',
        'Id_USER',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'integer',
        ];
    }

    public function shopper(): BelongsTo
    {
        return $this->belongsTo(Shopper::class, 'Id_USER', 'user_id');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'Id_products');
    }
}
