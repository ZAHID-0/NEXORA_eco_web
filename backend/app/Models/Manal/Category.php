<?php

namespace App\Models\Manal;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    const UPDATED_AT = null;

    protected $table = 'categories';

    protected $primaryKey = 'Id_categories';

    protected $fillable = ['name', 'slug', 'category_type'];
}
