<?php

namespace App\Models\Manal;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\Zahid\User;

class Seller extends Model
{
    protected $table = 'sellers';

    public $timestamps = false;

    protected $fillable = ['user_id'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
