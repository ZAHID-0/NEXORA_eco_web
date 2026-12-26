<?php

namespace App\Models\Manal;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Store extends Model
{
    use HasFactory;

    protected $table = 'stores';

    protected $primaryKey = 'Id_stores';

    protected $fillable = [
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
}
