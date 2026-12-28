<?php

namespace App\Models\Manal;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Models\Oussama\Product;
use App\Models\Manal\Store;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasFactory;

    const UPDATED_AT = null;

    protected $table = 'categories';

    protected $primaryKey = 'Id_categories';

    protected $fillable = ['name', 'slug', 'category_type'];

    public function stores(): BelongsToMany
    {
        return $this->belongsToMany(
            Store::class,
            'store_categories',
            'Id_categories',
            'Id_stores',
            'Id_categories',
            'Id_stores'
        );
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'Id_categories', 'Id_categories');
    }
}
