<?php

namespace App\Models\Manal;

use App\Models\Zahid\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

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

    public function user()
    {
        return $this->belongsTo(User::class, 'Id_USER');
    }
}
