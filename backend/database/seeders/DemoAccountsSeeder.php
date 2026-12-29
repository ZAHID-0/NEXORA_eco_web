<?php

namespace Database\Seeders;

use App\Models\Manal\Seller;
use App\Models\Zahid\Shopper;
use App\Models\Zahid\User;
use Illuminate\Database\Seeder;

class DemoAccountsSeeder extends Seeder
{
    public const SHOPPER_EMAIL = 'data_demo_shopper@nexora.local';
    public const SELLER_EMAIL = 'data_demo_seller@nexora.local';

    public function run(): void
    {
        $shopper = User::firstOrCreate(
            ['email' => self::SHOPPER_EMAIL],
            [
                'name' => 'data_demo',
                'password' => 'password123',
                'phone' => '+212 600 000 001',
                'is_active' => true,
            ]
        );
        Shopper::firstOrCreate(['user_id' => $shopper->id]);

        $seller = User::firstOrCreate(
            ['email' => self::SELLER_EMAIL],
            [
                'name' => 'data_demo',
                'password' => 'password123',
                'phone' => '+212 600 000 002',
                'is_active' => true,
            ]
        );
        Seller::firstOrCreate(['user_id' => $seller->id]);
    }
}
