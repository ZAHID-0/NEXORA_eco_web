<?php

namespace App\Models\Manal;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Oussama\Product;
use App\Models\Manal\Store;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasFactory;

    public const UPDATED_AT = null;

    protected $table = 'categories';

    protected $primaryKey = 'Id_categories';

    protected $fillable = ['name', 'slug', 'category_type'];

    public function stores(): HasMany
    {
        return $this->hasMany(Store::class, 'Id_categories', 'Id_categories');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'Id_categories', 'Id_categories');
    }
}
