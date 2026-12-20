<?php

namespace App\Models\Zahid;

use Illuminate\Database\Eloquent\Model;

class Conversation extends Model
{
    protected $fillable = ['user_id', 'title'];

    public function user() {
        return $this->belongsTo(\App\Models\Zahid\User::class);
    }

    public function messages() {
        return $this->hasMany(\App\Models\Zahid\Message::class);
    }

}
