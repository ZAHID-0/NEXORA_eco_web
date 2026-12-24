<?php

namespace App\Models\Manal;

use App\Models\Zahid\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ImageSearch extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'serching_img_ai';

    protected $primaryKey = 'id_serching';

    protected $fillable = [
        'image_url',
        'query_text',
        'status',
        'results_count',
        'Id_USER',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'Id_USER');
    }
}
