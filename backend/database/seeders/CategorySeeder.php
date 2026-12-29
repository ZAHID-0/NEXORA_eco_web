<?php

namespace Database\Seeders;

use App\Models\Manal\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Tech', 'slug' => 'tech', 'category_type' => 'both'],
            ['name' => 'Fashion', 'slug' => 'fashion', 'category_type' => 'both'],
            ['name' => 'Accessories', 'slug' => 'accessories', 'category_type' => 'product'],
            ['name' => 'Home', 'slug' => 'home', 'category_type' => 'both'],
            ['name' => 'Beauty', 'slug' => 'beauty', 'category_type' => 'product'],
            ['name' => 'Shoes', 'slug' => 'shoes', 'category_type' => 'product'],
            ['name' => 'Handmade', 'slug' => 'handmade', 'category_type' => 'product'],
            ['name' => 'Sports', 'slug' => 'sports', 'category_type' => 'product'],
            ['name' => 'Stationery', 'slug' => 'stationery', 'category_type' => 'product'],
        ];

        foreach ($categories as $category) {
            Category::firstOrCreate(['slug' => $category['slug']], $category);
        }
    }
}
