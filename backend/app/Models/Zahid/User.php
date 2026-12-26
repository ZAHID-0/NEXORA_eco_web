<?php

namespace App\Models\Zahid;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\Zahid\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'avatar_url',
        'is_active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    public function conversation()
    {
        return $this->hasOne(Conversation::class);
    }

    public function shopper()
    {
        return $this->hasOne(Shopper::class);
    }

    public function seller()
    {
        return $this->hasOne(\App\Models\Manal\Seller::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }
}
