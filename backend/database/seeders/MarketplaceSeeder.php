<?php

namespace Database\Seeders;

use App\Models\Manal\Category;
use App\Models\Manal\Seller;
use App\Models\Manal\Store;
use App\Models\Oussama\Address;
use App\Models\Oussama\OrderItem;
use App\Models\Oussama\Payment;
use App\Models\Oussama\Product;
use App\Models\Oussama\ProductVariant;
use App\Models\Zahid\Order;
use App\Models\Zahid\Shopper;
use App\Models\Zahid\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MarketplaceSeeder extends Seeder
{
    public const SHARED_PASSWORD = 'nexora123';

    public function run(): void
    {
        // 1. Seed categories
        $categoryData = [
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

        $categories = [];
        foreach ($categoryData as $row) {
            $categories[$row['name']] = Category::firstOrCreate(['slug' => $row['slug']], $row);
        }

        // 2. Seed 3 real stores with their own real seller accounts (shared password: nexora123)
        $storesConfig = [
            [
                'seller_name' => 'Lumen Audio Owner',
                'seller_email' => 'lumen@nexora.local',
                'phone' => '+212 600 100 001',
                'store' => [
                    'name' => 'Lumen Audio',
                    'slug' => 'lumen-audio',
                    'city' => 'Casablanca',
                    'description' => 'Honest sound, everyday carry, and studio essentials designed to last.',
                    'logo_url' => '/images/stores/lumen-logo.webp',
                    'banner_url' => '/images/stores/lumen-banner.webp',
                    'theme_color' => '#2563EB',
                    'shipping_policy' => 'Ships in 2-3 business days',
                    'return_policy' => 'Free returns within 14 days',
                    'free_shipping_threshold' => 300.00,
                    'visit_count' => 1240,
                ],
                'categories' => ['Tech', 'Sports', 'Stationery'],
                'products' => [
                    ['name' => 'Studio Headphones', 'category' => 'Tech', 'price' => 129, 'old_price' => 159, 'colors' => ['Black', 'White', 'Blue'], 'stock' => 24, 'image_url' => '/images/products/headphones.webp', 'description' => 'Over-ear headphones with 40 hours of battery and a soft, balanced sound.', 'label' => 'Bestseller'],
                    ['name' => 'Wireless Earbuds', 'category' => 'Tech', 'price' => 79, 'old_price' => null, 'colors' => ['Black', 'White'], 'stock' => 41, 'image_url' => '/images/products/earbuds.webp', 'description' => 'Compact earbuds with noise reduction and a pocket-size charging case.', 'label' => 'New'],
                    ['name' => 'Portable Speaker', 'category' => 'Tech', 'price' => 59, 'old_price' => null, 'colors' => ['Black', 'Sand'], 'stock' => 6, 'image_url' => '/images/products/speaker.webp', 'description' => 'Water-resistant speaker with 12 hours of playtime.', 'label' => 'Almost gone'],
                    ['name' => 'Trail Backpack', 'category' => 'Sports', 'price' => 85, 'old_price' => null, 'colors' => ['Green', 'Black'], 'stock' => 16, 'image_url' => '/images/products/backpack.webp', 'description' => '25 L light backpack with a rain cover.', 'label' => null],
                    ['name' => 'Water Bottle', 'category' => 'Sports', 'price' => 24, 'old_price' => null, 'colors' => ['Steel', 'Blue'], 'stock' => 70, 'image_url' => '/images/products/bottle.webp', 'description' => 'Insulated steel bottle, 750 ml.', 'label' => 'Bestseller'],
                    ['name' => 'Yoga Mat', 'category' => 'Sports', 'price' => 36, 'old_price' => null, 'colors' => ['Purple', 'Grey'], 'stock' => 22, 'image_url' => '/images/products/yogamat.webp', 'description' => 'Non-slip 6 mm mat with a carry strap.', 'label' => null],
                    ['name' => 'Leather Notebook', 'category' => 'Stationery', 'price' => 21, 'old_price' => null, 'colors' => ['Tan', 'Black'], 'stock' => 48, 'image_url' => '/images/products/notebook.webp', 'description' => 'A5 notebook with 200 dotted pages.', 'label' => null],
                    ['name' => 'Fountain Pen', 'category' => 'Stationery', 'price' => 38, 'old_price' => 45, 'colors' => ['Navy', 'Black'], 'stock' => 19, 'image_url' => '/images/products/pen.webp', 'description' => 'Smooth fountain pen with a steel nib.', 'label' => 'Almost gone'],
                ],
            ],
            [
                'seller_name' => 'Atelier Noor Owner',
                'seller_email' => 'noor@nexora.local',
                'phone' => '+212 600 100 002',
                'store' => [
                    'name' => 'Atelier Noor',
                    'slug' => 'atelier-noor',
                    'city' => 'Rabat',
                    'description' => 'Linen, leather footwear, and daily essentials cut in small batches.',
                    'logo_url' => '/images/stores/noor-logo.webp',
                    'banner_url' => '/images/stores/noor-banner.webp',
                    'theme_color' => '#C2410C',
                    'shipping_policy' => 'Ships in 3-5 business days',
                    'return_policy' => '14-day return policy',
                    'free_shipping_threshold' => 300.00,
                    'visit_count' => 980,
                ],
                'categories' => ['Fashion', 'Accessories', 'Shoes', 'Beauty', 'Stationery'],
                'products' => [
                    ['name' => 'Linen Shirt', 'category' => 'Fashion', 'price' => 48, 'old_price' => null, 'colors' => ['White', 'Sand', 'Olive'], 'stock' => 30, 'image_url' => '/images/products/shirt.webp', 'description' => 'Relaxed shirt in washed linen, soft from the first wear.', 'label' => null],
                    ['name' => 'Canvas Tote Bag', 'category' => 'Accessories', 'price' => 32, 'old_price' => 40, 'colors' => ['Natural', 'Black'], 'stock' => 52, 'image_url' => '/images/products/tote.webp', 'description' => 'Heavy canvas tote with an inner pocket.', 'label' => 'Member favorite'],
                    ['name' => 'Wool Scarf', 'category' => 'Accessories', 'price' => 39, 'old_price' => null, 'colors' => ['Grey', 'Rust'], 'stock' => 18, 'image_url' => '/images/products/scarf.webp', 'description' => 'Warm and light scarf in merino wool.', 'label' => null],
                    ['name' => 'Classic Sneakers', 'category' => 'Shoes', 'price' => 89, 'old_price' => null, 'colors' => ['White', 'Black', 'Navy'], 'stock' => 27, 'image_url' => '/images/products/sneaker.webp', 'description' => 'Minimal leather sneakers with a cushioned sole.', 'label' => 'New'],
                    ['name' => 'Leather Boots', 'category' => 'Shoes', 'price' => 119, 'old_price' => 140, 'colors' => ['Brown', 'Black'], 'stock' => 9, 'image_url' => '/images/products/boots.webp', 'description' => 'Full-grain leather ankle boots, resoleable.', 'label' => 'Almost gone'],
                    ['name' => 'Slip-on Sandals', 'category' => 'Shoes', 'price' => 45, 'old_price' => null, 'colors' => ['Sand', 'Black'], 'stock' => 33, 'image_url' => '/images/products/sandals.webp', 'description' => 'Soft footbed sandals for hot days.', 'label' => null],
                    ['name' => 'Desk Planner', 'category' => 'Stationery', 'price' => 16, 'old_price' => null, 'colors' => [], 'stock' => 3, 'image_url' => '/images/products/planner.webp', 'description' => 'Undated weekly planner with 52 tear-off pages.', 'label' => 'Almost gone'],
                    ['name' => 'Vitamin C Serum', 'category' => 'Beauty', 'price' => 34, 'old_price' => 42, 'colors' => [], 'stock' => 44, 'image_url' => '/images/products/serum.webp', 'description' => 'Brightening serum with 10% vitamin C, 30 ml.', 'label' => 'Bestseller'],
                ],
            ],
            [
                'seller_name' => 'Casa Verde Owner',
                'seller_email' => 'casa@nexora.local',
                'phone' => '+212 600 100 003',
                'store' => [
                    'name' => 'Casa Verde',
                    'slug' => 'casa-verde',
                    'city' => 'Marrakech',
                    'description' => 'Calm, natural objects for the home: ceramics, handmade rugs, and simple skincare.',
                    'logo_url' => '/images/stores/casa-logo.webp',
                    'banner_url' => '/images/stores/casa-banner.webp',
                    'theme_color' => '#0F7A55',
                    'shipping_policy' => 'Ships in 2-4 business days',
                    'return_policy' => '14-day return policy on unopened items',
                    'free_shipping_threshold' => 300.00,
                    'visit_count' => 870,
                ],
                'categories' => ['Home', 'Beauty', 'Handmade'],
                'products' => [
                    ['name' => 'Ceramic Table Lamp', 'category' => 'Home', 'price' => 64, 'old_price' => null, 'colors' => ['White', 'Terracotta'], 'stock' => 12, 'image_url' => '/images/products/lamp.webp', 'description' => 'Hand-glazed ceramic base with a linen shade.', 'label' => 'Small batch'],
                    ['name' => 'Woven Basket', 'category' => 'Home', 'price' => 28, 'old_price' => null, 'colors' => ['Natural'], 'stock' => 35, 'image_url' => '/images/products/basket.webp', 'description' => 'Seagrass basket, perfect for storage or plants.', 'label' => null],
                    ['name' => 'Scented Candle', 'category' => 'Home', 'price' => 18, 'old_price' => null, 'colors' => ['Fig', 'Cedar'], 'stock' => 60, 'image_url' => '/images/products/candle.webp', 'description' => 'Soy wax candle with 40 hours of burn time.', 'label' => 'Clean beauty'],
                    ['name' => 'Hydrating Cream', 'category' => 'Beauty', 'price' => 29, 'old_price' => null, 'colors' => [], 'stock' => 38, 'image_url' => '/images/products/cream.webp', 'description' => 'Light daily cream with hyaluronic acid, 50 ml.', 'label' => null],
                    ['name' => 'Clay Mask', 'category' => 'Beauty', 'price' => 22, 'old_price' => null, 'colors' => [], 'stock' => 0, 'image_url' => '/images/products/mask.webp', 'description' => 'Purifying clay mask for oily skin, 75 ml.', 'label' => null],
                    ['name' => 'Handmade Rug', 'category' => 'Handmade', 'price' => 140, 'old_price' => null, 'colors' => ['Cream', 'Red'], 'stock' => 5, 'image_url' => '/images/products/rug.webp', 'description' => 'Hand-knotted wool rug, 120 x 180 cm.', 'label' => 'Small batch'],
                    ['name' => 'Brass Tray', 'category' => 'Handmade', 'price' => 52, 'old_price' => null, 'colors' => ['Brass'], 'stock' => 14, 'image_url' => '/images/products/tray.webp', 'description' => 'Engraved brass serving tray, 40 cm.', 'label' => null],
                    ['name' => 'Leather Pouf', 'category' => 'Handmade', 'price' => 75, 'old_price' => 90, 'colors' => ['Tan', 'Black'], 'stock' => 11, 'image_url' => '/images/products/pouf.webp', 'description' => 'Hand-stitched leather pouf, sold filled.', 'label' => null],
                ],
            ],
        ];

        $firstProduct = null;
        $firstVariant = null;
        $firstStore = null;

        foreach ($storesConfig as $config) {
            $sellerUser = User::firstOrCreate(
                ['email' => $config['seller_email']],
                [
                    'name' => $config['seller_name'],
                    'password' => self::SHARED_PASSWORD,
                    'phone' => $config['phone'],
                    'is_active' => true,
                ]
            );
            $seller = Seller::firstOrCreate(['user_id' => $sellerUser->id]);

            $store = Store::firstOrCreate(
                ['slug' => $config['store']['slug']],
                array_merge($config['store'], [
                    'seller_id' => $seller->id,
                    'contact_email' => $config['seller_email'],
                    'contact_phone' => $config['phone'],
                ])
            );

            if (! $firstStore) {
                $firstStore = $store;
            }

            DB::table('store_owners')->updateOrInsert(
                ['Id_stores' => $store->Id_stores, 'user_id' => $sellerUser->id],
                ['created_at' => now()]
            );

            foreach ($config['categories'] as $catName) {
                if (isset($categories[$catName])) {
                    DB::table('store_categories')->updateOrInsert(
                        ['Id_stores' => $store->Id_stores, 'Id_categories' => $categories[$catName]->Id_categories],
                        ['created_at' => now()]
                    );
                }
            }

            foreach ($config['products'] as $pData) {
                $colors = $pData['colors'];
                unset($pData['colors']);
                $catName = $pData['category'];
                unset($pData['category']);
                $stock = (int) $pData['stock'];

                $product = Product::firstOrCreate(
                    [
                        'Id_stores' => $store->Id_stores,
                        'name' => $pData['name'],
                    ],
                    array_merge($pData, [
                        'Id_categories' => $categories[$catName]->Id_categories ?? null,
                        'status' => 'active',
                    ])
                );

                if (! $firstProduct) {
                    $firstProduct = $product;
                }

                $variantOptions = count($colors) > 0
                    ? array_map(static fn (string $color) => ['option_name' => 'color', 'option_value' => $color], $colors)
                    : [['option_name' => 'option', 'option_value' => 'Standard']];

                foreach ($variantOptions as $opt) {
                    $variant = ProductVariant::firstOrCreate(
                        [
                            'product_id' => $product->id,
                            'option_name' => $opt['option_name'],
                            'option_value' => $opt['option_value'],
                        ],
                        [
                            'stock' => $stock,
                        ]
                    );

                    if ($variant->stock === 0 && $stock > 0) {
                        $variant->stock = $stock;
                        $variant->save();
                    }

                    if (! $firstVariant) {
                        $firstVariant = $variant;
                    }
                }
            }
        }

        // 3. Seed 1 real shopper account with a default address and 1 sample order
        $shopperUser = User::firstOrCreate(
            ['email' => 'shopper@nexora.local'],
            [
                'name' => 'Amina Shopper',
                'password' => self::SHARED_PASSWORD,
                'phone' => '+212 600 200 001',
                'is_active' => true,
            ]
        );
        Shopper::firstOrCreate(['user_id' => $shopperUser->id]);

        $address = Address::firstOrCreate(
            [
                'user_id' => $shopperUser->id,
                'label' => 'Home',
            ],
            [
                'street' => '14 Avenue Mohammed V',
                'city' => 'Casablanca',
                'postal_code' => '20000',
                'country' => 'Morocco',
                'is_default' => true,
            ]
        );

        if ($firstProduct && $firstVariant && $firstStore && ! Order::where('user_id', $shopperUser->id)->exists()) {
            $order = Order::create([
                'user_id' => $shopperUser->id,
                'store_id' => $firstStore->Id_stores,
                'subtotal' => $firstProduct->price,
                'shipping_fee' => 30,
                'total' => $firstProduct->price + 30,
                'country' => $address->country,
                'shipping_name' => $shopperUser->name,
                'shipping_street' => $address->street,
                'shipping_city' => $address->city,
                'shipping_postal_code' => $address->postal_code,
                'status' => 'completed',
                'tracking_number' => 'NX-DEMO01',
            ]);

            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $firstProduct->id,
                'product_variant_id' => $firstVariant->id,
                'quantity' => 1,
                'unit_price' => $firstProduct->price,
                'total' => $firstProduct->price,
            ]);

            Payment::create([
                'order_id' => $order->id,
                'provider' => 'cod',
                'provider_reference' => 'COD-DEMO01',
                'amount' => $order->total,
                'currency' => 'MAD',
                'status' => 'paid',
                'paid_at' => now(),
            ]);
        }
    }
}
