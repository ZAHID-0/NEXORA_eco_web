<?php

namespace App\Models\Zahid;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shopper extends User
{
    protected $table = 'shoppers';

    public $timestamps = false;

    protected $fillable = [
        'user_id',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
