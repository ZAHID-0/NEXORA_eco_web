<?php

namespace App\Models\Manal;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Catalog extends Model
{
    use HasFactory;

    protected $table = 'products';

    protected $primaryKey = 'Id_products';

    protected $fillable = [
        'name',
        'category',
        'description',
        'price',
        'old_price',
        'stock',
        'image',
        'colors',
        'Id_stores',
    ];

    protected function casts(): array
    {
        return [
            'colors' => 'array',
        ];
    }

    public function store()
    {
        return $this->belongsTo(Store::class, 'Id_stores');
    }
}
