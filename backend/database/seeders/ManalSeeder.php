<?php

namespace Database\Seeders;

use App\Models\Manal\Category;
use App\Models\Manal\Seller;
use App\Models\Manal\Store;
use App\Models\Zahid\User;
use Illuminate\Database\Seeder;

class ManalSeeder extends Seeder
{
    /**
     * Seed sample categories and a store linked to the demo seller account.
     */
    public function run(): void
    {
        $categories = [
            ['name' => 'Tech', 'slug' => 'tech', 'category_type' => 'both'],
            ['name' => 'Fashion', 'slug' => 'fashion', 'category_type' => 'both'],
            ['name' => 'Accessories', 'slug' => 'accessories', 'category_type' => 'product'],
            ['name' => 'Home', 'slug' => 'home', 'category_type' => 'both'],
            ['name' => 'Shoes', 'slug' => 'shoes', 'category_type' => 'product'],
        ];

        foreach ($categories as $data) {
            Category::firstOrCreate(['slug' => $data['slug']], $data);
        }

        $seller = Seller::first();
        if (! $seller) {
            $user = User::firstOrCreate(
                ['email' => DemoAccountsSeeder::SELLER_EMAIL],
                [
                    'name' => 'data_demo',
                    'password' => 'password123',
                    'phone' => '+212 600 000 002',
                    'is_active' => true,
                ]
            );
            $seller = Seller::firstOrCreate(['user_id' => $user->id]);
        }

        Store::firstOrCreate(
            ['slug' => 'nexora-demo-store'],
            [
                'seller_id' => $seller->id,
                'name' => 'NEXORA Demo Store',
                'city' => 'Casablanca',
                'description' => 'Sample store linked to the demo seller account.',
                'theme_color' => '#0d9488',
                'shipping_policy' => 'Ships within 2-4 business days across Morocco.',
                'return_policy' => 'Free returns within 14 days.',
                'contact_email' => DemoAccountsSeeder::SELLER_EMAIL,
                'contact_phone' => '+212 600 000 002',
                'free_shipping_threshold' => 500.00,
                'visit_count' => 0,
            ]
        );
    }
}
