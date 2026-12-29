<?php

namespace App\Models\Oussama;

use App\Models\Zahid\Shopper;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Address extends Model
{
    use HasFactory;

    protected $table = 'addresses';

    protected $fillable = [
        'user_id',
        'label',
        'street',
        'city',
        'postal_code',
        'country',
        'is_default',
    ];

    protected function casts(): array
    {
        return [
            'is_default' => 'boolean',
        ];
    }

    public function shopper(): BelongsTo
    {
        return $this->belongsTo(Shopper::class, 'user_id', 'user_id');
    }
}
