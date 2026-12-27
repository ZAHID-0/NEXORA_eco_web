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
        'image_path',
        'query_text',
        'ai_description',
        'ai_category',
        'ai_keywords',
        'ai_colors',
        'ai_provider',
        'ai_response',
        'status',
        'results_count',
        'matched_product_ids',
        'error_message',
        'Id_USER',
    ];

    protected function casts(): array
    {
        return [
            'ai_keywords' => 'array',
            'ai_colors' => 'array',
            'ai_response' => 'array',
            'matched_product_ids' => 'array',
            'results_count' => 'integer',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'Id_USER');
    }
}
