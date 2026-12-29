<?php

namespace Tests\Feature;

use App\Models\Manal\Category;
use App\Models\Manal\Review;
use App\Models\Manal\Seller;
use App\Models\Manal\Store;
use App\Models\Oussama\Address;
use App\Models\Zahid\OrderItem;
use App\Models\Oussama\Payment;
use App\Models\Oussama\Product;
use App\Models\Oussama\ProductVariant;
use App\Models\Manal\BagItem;
use App\Models\Zahid\Conversation;
use App\Models\Zahid\Order;
use App\Models\Zahid\Shopper;
use App\Models\Zahid\User;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BackendQaTest extends TestCase
{
    use RefreshDatabase;

    public function test_category_seeder_is_repeatable(): void
    {
        $this->seed(CategorySeeder::class);
        $this->assertDatabaseCount('categories', 9);
        $this->assertDatabaseHas('categories', [
            'slug' => 'tech',
            'category_type' => 'both',
        ]);

        $this->seed(CategorySeeder::class);
        $this->assertDatabaseCount('categories', 9);
    }

    public function test_registration_login_profile_logout_and_password_hashing(): void
    {
        $register = $this->postJson('/api/register', [
            'name' => 'QA Shopper',
            'email' => 'qa@example.test',
            'password' => 'password123',
            'phone' => '0600000000',
            'role' => 'shopper',
        ]);

        $register->assertCreated()->assertJsonStructure(['user', 'token']);
        $user = User::where('email', 'qa@example.test')->firstOrFail();
        $this->assertTrue(Hash::check('password123', $user->password));
        $this->assertTrue(Shopper::where('user_id', $user->id)->exists());

        $login = $this->postJson('/api/login', [
            'email' => 'qa@example.test',
            'password' => 'password123',
        ]);
        $login->assertOk()->assertJsonStructure(['token', 'user']);

        Sanctum::actingAs($user);
        $this->getJson('/api/me')->assertOk()->assertJsonPath('email', 'qa@example.test');
        $this->postJson('/api/logout')->assertOk();
    }

    public function test_invalid_login_and_missing_auth_are_rejected(): void
    {
        $this->postJson('/api/login', [
            'email' => 'missing@example.test',
            'password' => 'password123',
        ])->assertUnauthorized();

        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_seller_registration_and_shopper_authorization_rules(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'QA Seller',
            'email' => 'seller@example.test',
            'password' => 'password123',
            'role' => 'seller',
        ]);
        $response->assertCreated();

        $sellerUser = User::where('email', 'seller@example.test')->firstOrFail();
        $this->assertTrue(Seller::where('user_id', $sellerUser->id)->exists());

        Sanctum::actingAs($sellerUser);
        $this->postJson('/api/categories', [
            'name' => 'Electronics',
            'slug' => 'electronics',
            'category_type' => 'product',
        ])->assertCreated();

        $shopper = $this->createShopper('shopper@example.test');
        Sanctum::actingAs($shopper);
        $this->postJson('/api/categories', [
            'name' => 'Other',
            'slug' => 'other',
            'category_type' => 'product',
        ], )->assertForbidden();
    }

    public function test_addresses_are_user_scoped_and_default_address_is_managed(): void
    {
        $user = $this->createShopper('address@example.test');
        Sanctum::actingAs($user);

        $first = $this->postJson('/api/addresses', [
            'label' => 'Home',
            'street' => '1 Test Street',
            'city' => 'Casablanca',
            'country' => 'Morocco',
        ]);
        $first->assertCreated()->assertJsonPath('address.is_default', true);

        $second = $this->postJson('/api/addresses', [
            'label' => 'Work',
            'street' => '2 Test Street',
            'city' => 'Rabat',
            'is_default' => true,
        ]);
        $second->assertCreated()->assertJsonPath('address.is_default', true);
        $this->assertDatabaseHas('addresses', [
            'id' => $first->json('address.id'),
            'is_default' => false,
        ]);

        $other = $this->createShopper('other-address@example.test');
        Sanctum::actingAs($other);
        $this->putJson('/api/addresses/'.$first->json('address.id'), [
            'label' => 'Stolen',
        ])->assertNotFound();
    }

    public function test_relationship_methods_return_expected_records(): void
    {
        $user = $this->createShopper('relations@example.test');
        $shopper = $user->shopper()->firstOrFail();

        $category = Category::create([
            'name' => 'Shoes',
            'slug' => 'shoes',
            'category_type' => 'product',
        ]);
        $store = Store::create([
            'Id_categories' => $category->Id_categories,
            'name' => 'Relation Store',
            'slug' => 'relation-store',
            'city' => 'Casablanca',
        ]);

        $product = Product::create([
            'Id_stores' => $store->Id_stores,
            'Id_categories' => $category->Id_categories,
            'name' => 'Sneaker',
            'price' => 500,
            'stock' => 20,
            'status' => 'active',
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'option_name' => 'color',
            'option_value' => 'Blue',
            'stock' => 5,
        ]);

        $address = Address::create([
            'user_id' => $user->id,
            'label' => 'Home',
            'street' => 'Street',
            'city' => 'City',
            'is_default' => true,
        ]);
        $conversation = Conversation::create([
            'user_id' => $user->id,
            'title' => 'Help',
        ]);
        $shopper = Shopper::where('user_id', $user->id)->firstOrFail();
        $bag = BagItem::create([
            'shopper_id' => $shopper->id,
            'product_variant_id' => $variant->id,
        ]);

        $this->assertTrue($shopper->user->is($user));
        $this->assertTrue($shopper->addresses->contains($address));
        $this->assertTrue($shopper->conversations->contains($conversation));
        $this->assertTrue($shopper->bagItems->contains($bag));
        $this->assertTrue($bag->shopper->is($shopper));
        $this->assertTrue($bag->productVariant->is($variant));
        $this->assertTrue($variant->bagItems->contains($bag));
        $this->assertTrue($variant->product->is($product));
        $this->assertTrue($product->store->is($store));
        $this->assertTrue($store->category->is($category));
        $this->assertTrue($store->products->contains($product));
        $this->assertTrue($product->variants->contains($variant));

        $this->assertFalse(class_exists('App\\Models\\Client'));
        $this->assertFalse(class_exists('App\\Models\\City'));
    }

    public function test_likes_reference_products_and_prevent_duplicates(): void
    {
        $user = $this->createShopper('like@example.test');
        $store = $this->createStoreAndOwner();
        $product = $this->createProduct($store);
        Sanctum::actingAs($user);

        $this->postJson('/api/products/'.$product->id.'/like')
            ->assertCreated()
            ->assertJsonPath('liked', true);
        $this->postJson('/api/products/'.$product->id.'/like')
            ->assertOk();
        $this->assertDatabaseCount('product_likes', 1);

        $this->getJson('/api/likes')
            ->assertOk()
            ->assertJsonPath('likedProductIds.0', (string) $product->id);
        $this->deleteJson('/api/products/'.$product->id.'/like')->assertOk();
        $this->assertDatabaseCount('product_likes', 0);
    }

    public function test_follows_reference_stores_and_prevent_duplicates(): void
    {
        $user = $this->createShopper('follow@example.test');
        $store = $this->createStoreAndOwner();
        Sanctum::actingAs($user);

        $this->postJson('/api/stores/'.$store->Id_stores.'/follow')
            ->assertCreated()
            ->assertJsonPath('followers_count', 1);
        $this->postJson('/api/stores/'.$store->Id_stores.'/follow')->assertOk();
        $this->assertDatabaseCount('store_follows', 1);
        $this->getJson('/api/stores')
            ->assertOk()
            ->assertJsonPath('listOfStores.0.shoppers_who_follow_count', 1);
        $this->deleteJson('/api/stores/'.$store->Id_stores.'/follow')->assertOk();
        $this->assertDatabaseCount('store_follows', 0);
    }

    public function test_bag_saves_quantities_and_enforces_variant_stock(): void
    {
        $user = $this->createShopper('bag@example.test');
        $store = $this->createStoreAndOwner();
        $product = $this->createProduct($store);
        $variant = $product->variants()->firstOrFail();
        Sanctum::actingAs($user);

        $this->postJson('/api/bag', ['product_variant_id' => $variant->id, 'quantity' => 2])
            ->assertCreated()
            ->assertJsonPath('item.quantity', 2);
        $this->postJson('/api/bag', ['product_variant_id' => $variant->id, 'quantity' => 3])
            ->assertOk()
            ->assertJsonPath('item.quantity', 5);
        $this->assertDatabaseCount('bag_items', 1);
        $this->assertDatabaseHas('bag_items', [
            'shopper_id' => $user->shopper->id,
            'product_variant_id' => $variant->id,
            'quantity' => 5,
        ]);
        $this->assertDatabaseMissing('bag_items', ['product_id' => $product->id]);

        $item = BagItem::firstOrFail();
        $this->putJson('/api/bag/'.$item->id, ['quantity' => 8])
            ->assertOk()
            ->assertJsonPath('item.quantity', 8);
        $this->putJson('/api/bag/'.$item->id, ['quantity' => 11])->assertUnprocessable();
        $this->getJson('/api/bag')->assertJsonPath('items.0.quantity', 8);
        $this->deleteJson('/api/bag/'.$item->id)->assertOk();
        $this->deleteJson('/api/bag')->assertOk();
    }

    public function test_checkout_is_validated_transactionally_and_updates_stock(): void
    {
        $user = $this->createShopper('checkout@example.test');
        $store = $this->createStoreAndOwner();
        $product = $this->createProduct($store);
        $variant = $product->variants()->firstOrFail();
        $variant->stock = 3;
        $variant->save();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/orders', [
            'store_id' => $store->Id_stores,
            'items' => [
                ['product_variant_id' => $variant->id, 'quantity' => 2],
            ],
            'shipping_fee' => 25,
            'country' => 'Morocco',
            'shipping_name' => 'QA Shopper',
            'shipping_street' => '1 Test Street',
            'shipping_city' => 'Casablanca',
            'shipping_postal_code' => '20000',
        ]);
        $response->assertCreated();
        $this->assertDatabaseHas('orders', [
            'user_id' => $user->id,
            'store_id' => $store->Id_stores,
            'country' => 'Morocco',
            'shipping_name' => 'QA Shopper',
            'shipping_street' => '1 Test Street',
            'shipping_city' => 'Casablanca',
            'shipping_postal_code' => '20000',
        ]);
        $this->assertDatabaseHas('order_items', [
            'product_variant_id' => $variant->id,
            'quantity' => 2,
            'unit_price' => 100,
        ]);
        $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 1]);

        $this->postJson('/api/orders', [
            'store_id' => $store->Id_stores,
            'items' => [['product_variant_id' => $variant->id, 'quantity' => 2]],
        ])->assertUnprocessable();
        $this->assertDatabaseCount('orders', 1);
    }

    public function test_cancelling_a_processing_order_restores_variant_stock_once(): void
    {
        $user = $this->createShopper('cancel-order@example.test');
        $store = $this->createStoreAndOwner();
        $product = $this->createProduct($store);
        $variant = $product->variants()->firstOrFail();
        $variant->stock = 1;
        $variant->save();
        $order = Order::create([
            'user_id' => $user->id,
            'store_id' => $store->Id_stores,
            'subtotal' => 200,
            'shipping_fee' => 0,
            'total' => 200,
            'country' => 'Morocco',
            'status' => 'processing',
        ]);
        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_variant_id' => $variant->id,
            'quantity' => 2,
            'unit_price' => 100,
            'total' => 200,
        ]);

        $storeOwner = User::findOrFail($store->seller->user_id);
        Sanctum::actingAs($storeOwner);
        $this->getJson('/api/orders')->assertOk()->assertJsonCount(1);
        $this->getJson('/api/orders/'.$order->id)->assertOk();

        Sanctum::actingAs($user);
        $this->patchJson('/api/orders/'.$order->id.'/status', [
            'status' => 'shipped',
        ])->assertForbidden();

        $this->patchJson('/api/orders/'.$order->id.'/status', [
            'status' => 'cancelled',
        ])->assertOk();
        $this->assertDatabaseHas('product_variants', [
            'id' => $variant->id,
            'stock' => 3,
        ]);

        $this->patchJson('/api/orders/'.$order->id.'/status', [
            'status' => 'cancelled',
        ])->assertOk();
        $this->assertDatabaseHas('product_variants', [
            'id' => $variant->id,
            'stock' => 3,
        ]);
    }

    public function test_shopper_can_mark_order_completed_and_rate_product(): void
    {
        $user = $this->createShopper('complete-order@example.test');
        $store = $this->createStoreAndOwner('complete-seller@example.test');
        $product = $this->createProduct($store);
        $variant = $product->variants()->firstOrFail();

        $order = Order::create([
            'user_id' => $user->id,
            'store_id' => $store->Id_stores,
            'subtotal' => 100,
            'shipping_fee' => 0,
            'total' => 100,
            'country' => 'Morocco',
            'status' => 'processing',
        ]);
        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_variant_id' => $variant->id,
            'quantity' => 1,
            'unit_price' => 100,
            'total' => 100,
        ]);

        Sanctum::actingAs($user);
        $this->patchJson('/api/orders/'.$order->id.'/status', [
            'status' => 'completed',
        ])->assertOk()->assertJsonPath('status', 'completed');

        $this->postJson('/api/products/'.$product->id.'/reviews', [
            'rating' => 5,
            'comment' => 'Great product!',
        ])->assertCreated()->assertJsonPath('review.rating', 5);
    }

    public function test_checkout_rejects_empty_cross_store_and_invalid_variant_requests(): void
    {
        $user = $this->createShopper('checkout-errors@example.test');
        $store = $this->createStoreAndOwner();
        Sanctum::actingAs($user);

        $this->postJson('/api/orders', [
            'store_id' => $store->Id_stores,
            'items' => [],
        ], )->assertUnprocessable();

        $otherStore = $this->createStoreAndOwner('other-store@example.test');
        $product = $this->createProduct($otherStore);
        $variant = $product->variants()->firstOrFail();

        $this->postJson('/api/orders', [
            'store_id' => $store->Id_stores,
            'items' => [['product_variant_id' => $variant->id, 'quantity' => 1]],
        ], )->assertUnprocessable();
    }

    public function test_reviews_require_purchase_and_prevent_duplicates(): void
    {
        $user = $this->createShopper('review@example.test');
        $store = $this->createStoreAndOwner();
        $product = $this->createProduct($store);
        Sanctum::actingAs($user);

        $this->postJson('/api/products/'.$product->id.'/reviews', [
            'rating' => 5,
            'comment' => 'Great',
        ])->assertForbidden();

        $order = Order::create([
            'user_id' => $user->id,
            'store_id' => $store->Id_stores,
            'subtotal' => 100,
            'shipping_fee' => 0,
            'total' => 100,
            'country' => 'Morocco',
            'status' => 'completed',
        ]);
        Payment::create([
            'order_id' => $order->id,
            'provider' => 'test',
            'amount' => 100,
            'currency' => 'MAD',
            'status' => 'pending',
            'paid_at' => null,
        ]);
        $variant = $product->variants()->firstOrFail();
        OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_variant_id' => $variant->id,
            'quantity' => 1,
            'unit_price' => 100,
            'total' => 100,
        ]);

        $reviewResponse = $this->postJson('/api/products/'.$product->id.'/reviews', [
            'rating' => 5,
        ])->assertCreated()
            ->assertJsonPath('review.rating', 5)
            ->assertJsonPath('review.comment', null);
        $this->postJson('/api/products/'.$product->id.'/reviews', [
            'rating' => 4,
        ])->assertConflict();
        $reviewId = $reviewResponse->json('review.Id_reviews');
        $this->putJson('/api/reviews/'.$reviewId, ['rating' => 4])
            ->assertOk()
            ->assertJsonPath('review.rating', 4);
        $this->deleteJson('/api/reviews/'.$reviewId)->assertOk();
    }

    public function test_payments_are_owner_scoped_and_match_order_total(): void
    {
        $user = $this->createShopper('payment@example.test');
        $store = $this->createStoreAndOwner();
        $order = Order::create([
            'user_id' => $user->id,
            'store_id' => $store->Id_stores,
            'subtotal' => 100,
            'shipping_fee' => 20,
            'total' => 120,
            'country' => 'Morocco',
            'status' => 'processing',
        ]);
        Sanctum::actingAs($user);

        $this->postJson('/api/orders/'.$order->id.'/payments', [
            'provider' => 'cod',
            'amount' => 100,
        ])->assertUnprocessable();

        $paymentResponse = $this->postJson('/api/orders/'.$order->id.'/payments', [
            'provider' => 'cod',
            'amount' => 120,
        ])->assertCreated();
        $paymentId = $paymentResponse->json('payment.id');
        $this->postJson('/api/orders/'.$order->id.'/payments', [
            'provider' => 'cod',
            'amount' => 120,
        ])->assertOk()->assertJsonPath('payment.id', $paymentId);
        $this->assertDatabaseCount('payments', 1);
        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'status' => 'pending',
            'paid_at' => null,
        ]);
        $this->getJson('/api/orders/'.$order->id.'/payments')->assertOk();

        $other = $this->createShopper('payment-other@example.test');
        Sanctum::actingAs($other);
        $this->getJson('/api/orders/'.$order->id.'/payments')->assertForbidden();
    }

    public function test_followed_store_ids_can_be_loaded_and_updated(): void
    {
        $user = $this->createShopper('follow-store@example.test');
        $store = $this->createStoreAndOwner();
        Sanctum::actingAs($user);

        $this->getJson('/api/follows')
            ->assertOk()
            ->assertJsonPath('followedStoreIds', []);

        $this->postJson('/api/stores/'.$store->Id_stores.'/follow')
            ->assertCreated()
            ->assertJsonPath('following', true);

        $this->getJson('/api/follows')
            ->assertOk()
            ->assertJsonPath('followedStoreIds.0', (string) $store->Id_stores);

        $this->deleteJson('/api/stores/'.$store->Id_stores.'/follow')
            ->assertOk()
            ->assertJsonPath('following', false);

        $this->getJson('/api/follows')
            ->assertOk()
            ->assertJsonPath('followedStoreIds', []);
    }

    public function test_seller_can_own_only_one_store_and_store_has_one_category(): void
    {
        $store = $this->createStoreAndOwner('principal-store-owner@example.test');
        $principal = User::where('email', 'principal-store-owner@example.test')->firstOrFail();
        $otherSeller = $this->createSellerUser('other-seller@example.test');
        $category = Category::create([
            'name' => 'QA Category',
            'slug' => 'qa-category-'.uniqid(),
            'category_type' => 'both',
        ]);
        Sanctum::actingAs($principal);

        $this->getJson('/api/stores/'.$store->Id_stores.'/owners')->assertNotFound();
        $this->postJson('/api/stores', [
            'name' => 'Second Store',
            'slug' => 'second-store-'.uniqid(),
            'city' => 'Rabat',
            'category_id' => $category->Id_categories,
        ])->assertConflict();

        $this->getJson('/api/stores/'.$store->Id_stores.'/categories')
            ->assertOk()
            ->assertJsonCount(0, 'categories');
        $this->postJson('/api/stores/'.$store->Id_stores.'/categories/'.$category->Id_categories)
            ->assertOk();
        $productOnlyCategory = Category::create([
            'name' => 'Product-only category',
            'slug' => 'product-only-category-'.uniqid(),
            'category_type' => 'product',
        ]);
        $this->postJson('/api/stores/'.$store->Id_stores.'/categories/'.$productOnlyCategory->Id_categories)
            ->assertUnprocessable();
        $this->getJson('/api/stores/'.$store->Id_stores.'/categories')
            ->assertOk()
            ->assertJsonPath('categories.0.Id_categories', $category->Id_categories);
        $this->putJson('/api/categories/'.$category->Id_categories, [
            'name' => $category->name,
            'slug' => $category->slug,
            'category_type' => 'product',
        ])->assertConflict();
        $this->deleteJson('/api/categories/'.$category->Id_categories)
            ->assertConflict();
        $this->deleteJson('/api/stores/'.$store->Id_stores.'/categories/'.$category->Id_categories)
            ->assertConflict();
        $this->assertDatabaseHas('stores', [
            'Id_stores' => $store->Id_stores,
            'Id_categories' => $category->Id_categories,
        ]);

        Sanctum::actingAs($this->createShopper('unrelated-store-shopper@example.test'));
        $this->getJson('/api/stores/'.$store->Id_stores.'/categories')->assertForbidden();

        Sanctum::actingAs($otherSeller);
        $this->getJson('/api/stores/'.$store->Id_stores.'/categories')->assertForbidden();
    }

    public function test_store_owners_can_load_analytics_and_customer_data(): void
    {
        $store = $this->createStoreAndOwner('analytics-owner@example.test');
        $owner = User::where('email', 'analytics-owner@example.test')->firstOrFail();
        Sanctum::actingAs($owner);

        $this->getJson('/api/stores/'.$store->Id_stores.'/analytics')
            ->assertOk()
            ->assertJsonPath('storeId', (string) $store->Id_stores);
        $this->getJson('/api/stores/'.$store->Id_stores.'/customers')
            ->assertOk()
            ->assertJsonCount(0, 'customers');
    }

    public function test_conversation_and_messages_are_scoped_to_user(): void
    {
        $user = $this->createShopper('chat@example.test');
        Sanctum::actingAs($user);

        $this->postJson('/api/conversation/open', ['title' => 'Support'])->assertSuccessful();
        $this->postJson('/api/conversation/messages', [
            'content' => 'Hello',
            'role' => 'assistant',
        ])->assertSuccessful();
        $this->getJson('/api/conversation/messages')->assertOk();

        $this->assertSame(1, Conversation::where('user_id', $user->id)->count());
    }

    public function test_assistant_uses_configured_openrouter_and_returns_catalog_suggestions(): void
    {
        $user = $this->createShopper('assistant-ai@example.test');
        $store = $this->createStoreAndOwner();
        $product = $this->createProduct($store);
        $category = Category::create([
            'name' => 'Tech',
            'slug' => 'assistant-tech',
            'category_type' => 'product',
        ]);
        $product->Id_categories = $category->Id_categories;
        $product->save();
        config([
            'services.openrouter.api_key' => 'test-key',
            'services.openrouter.model' => 'test/model',
            'app.url' => 'https://nexora.test',
        ]);
        Http::fake([
            'https://openrouter.ai/api/v1/chat/completions' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'reply' => 'This product may suit you.',
                            'suggestionType' => 'product',
                            'products' => [['id' => (string) $product->id, 'reason' => 'Matches your request']],
                            'stores' => [],
                        ]),
                    ],
                ]],
            ]),
        ]);
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/conversation/messages', [
            'content' => 'Recommend a product',
        ])->assertOk()
            ->assertJsonPath('suggestions.engine', 'openrouter')
            ->assertJsonPath('suggestions.products.0.id', (string) $product->id);

        Http::assertSent(static function ($request) {
            return $request->url() === 'https://openrouter.ai/api/v1/chat/completions'
                && $request['model'] === 'test/model'
                && $request->hasHeader('Authorization', 'Bearer test-key')
                && str_contains($request['messages'][0]['content'], 'Tech');
        });
        $this->assertSame('This product may suit you.', $response->json('content'));
    }

    public function test_assistant_uses_local_catalog_matching_without_provider_credentials(): void
    {
        $user = $this->createShopper('assistant-local@example.test');
        $store = $this->createStoreAndOwner();
        $product = $this->createProduct($store);
        $category = Category::create([
            'name' => 'Tech',
            'slug' => 'local-assistant-tech',
            'category_type' => 'product',
        ]);
        $product->Id_categories = $category->Id_categories;
        $product->save();
        config(['services.openrouter.api_key' => '']);
        Sanctum::actingAs($user);

        $this->postJson('/api/conversation/messages', [
            'content' => 'Find technology in Tech',
        ])->assertOk()
            ->assertJsonPath('suggestions.engine', 'keyword')
            ->assertJsonPath('suggestions.products.0.id', (string) $product->id);
    }

    public function test_store_and_product_mutations_require_ownership(): void
    {
        $sellerUser = User::create([
            'name' => 'Store Seller',
            'email' => 'store-seller@example.test',
            'password' => 'password123',
        ]);
        $seller = Seller::create(['user_id' => $sellerUser->id]);
        $category = Category::create([
            'name' => 'Store category',
            'slug' => 'store-category',
            'category_type' => 'both',
        ]);
        Sanctum::actingAs($sellerUser);

        $storeResponse = $this->postJson('/api/stores', [
            'name' => 'Owned Store',
            'slug' => 'owned-store',
            'city' => 'Casablanca',
            'category_id' => $category->Id_categories,
        ]);
        $storeResponse->assertCreated();
        $storeId = $storeResponse->json('store.Id_stores');

        $productCategory = Category::create([
            'name' => 'Product category',
            'slug' => 'product-category',
            'category_type' => 'product',
        ]);
        $productResponse = $this->postJson('/api/stores/'.$storeId.'/products', [
            'name' => 'Owned Product',
            'category' => $productCategory->name,
            'price' => 250,
            'stock' => 8,
            'colors' => ['Red', 'Blue'],
        ]);
        $productResponse->assertCreated();
        $productId = $productResponse->json('product.id');
        $this->assertDatabaseHas('products', [
            'id' => $productId,
            'Id_stores' => $storeId,
            'name' => 'Owned Product',
        ]);
        $this->assertSame(2, $productResponse->json('product.variants') ? count($productResponse->json('product.variants')) : 0);
        $this->postJson('/api/stores', [
            'name' => 'Another Store',
            'slug' => 'another-owned-store',
            'city' => 'Rabat',
            'category_id' => $category->Id_categories,
        ])->assertConflict();
        $variantId = $productResponse->json('product.variants.0.id');
        $this->putJson('/api/product-variants/'.$variantId.'/stock', [
            'stock' => 12,
        ])->assertOk();
        $this->assertDatabaseHas('product_variants', ['id' => $variantId, 'stock' => 12]);

        $other = $this->createShopper('store-other@example.test');
        Sanctum::actingAs($other);
        $this->putJson('/api/stores/'.$storeId, [
            'name' => 'Hijacked',
            'slug' => 'owned-store',
            'city' => 'Rabat',
        ])->assertForbidden();
        $this->putJson('/api/stores/'.$storeId.'/products/'.$productId, [
            'name' => 'Hijacked',
        ])->assertForbidden();
    }

    public function test_product_option_edits_preserve_variants_and_protect_saved_bag_items(): void
    {
        $sellerUser = $this->createSellerUser('variant-edit@example.test');
        $store = Store::create([
            'seller_id' => $sellerUser->seller->id,
            'name' => 'Variant Store',
            'slug' => 'variant-store',
            'city' => 'Casablanca',
        ]);
        $product = $this->createProduct($store);
        $black = $product->variants()->where('option_value', 'Black')->firstOrFail();
        Sanctum::actingAs($sellerUser);

        $this->putJson('/api/stores/'.$store->Id_stores.'/products/'.$product->id, [
            'colors' => ['Black', 'Red'],
            'stock' => 8,
        ])->assertOk();
        $this->assertSame(
            (int) $black->id,
            (int) $product->variants()->where('option_value', 'Black')->value('id'),
        );

        $red = $product->variants()->where('option_value', 'Red')->firstOrFail();
        $shopper = $this->createShopper('variant-bag@example.test');
        BagItem::create([
            'shopper_id' => $shopper->shopper->id,
            'product_variant_id' => $red->id,
        ]);

        $this->putJson('/api/stores/'.$store->Id_stores.'/products/'.$product->id, [
            'colors' => ['Black'],
        ])->assertConflict();
        $this->assertDatabaseHas('bag_items', [
            'shopper_id' => $shopper->shopper->id,
            'product_variant_id' => $red->id,
        ]);
    }

    public function test_delete_default_address_selects_another_default(): void
    {
        $user = $this->createShopper('default-address@example.test');
        Sanctum::actingAs($user);

        $first = $this->postJson('/api/addresses', [
            'label' => 'First',
            'street' => '1 Street',
            'city' => 'Casablanca',
        ])->assertCreated();
        $second = $this->postJson('/api/addresses', [
            'label' => 'Second',
            'street' => '2 Street',
            'city' => 'Rabat',
            'is_default' => true,
        ])->assertCreated();

        $this->deleteJson('/api/addresses/'.$second->json('address.id'))->assertOk();
        $this->assertDatabaseHas('addresses', [
            'id' => $first->json('address.id'),
            'is_default' => true,
        ]);
    }

    public function test_seller_mutations_are_limited_to_the_authenticated_seller(): void
    {
        $sellerOne = $this->createSellerUser('seller-one@example.test');
        $sellerTwo = $this->createSellerUser('seller-two@example.test');

        Sanctum::actingAs($sellerOne);
        $this->putJson('/api/sellers/'.$sellerTwo->seller->id, [
            'user_id' => $sellerTwo->id,
        ])->assertForbidden();
        $this->deleteJson('/api/sellers/'.$sellerTwo->seller->id)->assertForbidden();

        $this->putJson('/api/sellers/'.$sellerOne->seller->id, [
            'user_id' => $sellerOne->id,
        ])->assertOk();
    }

    public function test_default_address_cannot_be_disabled_and_store_seller_is_not_reassigned(): void
    {
        $sellerUser = $this->createSellerUser('store-security@example.test');
        $category = Category::create([
            'name' => 'Security category',
            'slug' => 'security-category',
            'category_type' => 'both',
        ]);
        Sanctum::actingAs($sellerUser);

        $storeResponse = $this->postJson('/api/stores', [
            'name' => 'Security Store',
            'slug' => 'security-store',
            'city' => 'Casablanca',
            'category_id' => $category->Id_categories,
            'seller_id' => 999,
        ]);
        $storeResponse->assertCreated();
        $store = Store::findOrFail($storeResponse->json('store.Id_stores'));
        $this->assertSame((int) $sellerUser->seller->id, (int) $store->seller_id);

        $shopper = $this->createShopper('address-security@example.test');
        Sanctum::actingAs($shopper);
        $addressResponse = $this->postJson('/api/addresses', [
            'label' => 'Home',
            'street' => '1 Security Street',
            'city' => 'Casablanca',
            'is_default' => false,
        ]);
        $addressResponse->assertCreated();
        $this->assertDatabaseHas('addresses', [
            'id' => $addressResponse->json('address.id'),
            'is_default' => true,
        ]);
        $this->putJson('/api/addresses/'.$addressResponse->json('address.id'), [
            'is_default' => false,
        ])->assertOk();
        $this->assertDatabaseHas('addresses', [
            'id' => $addressResponse->json('address.id'),
            'is_default' => true,
        ]);
    }

    private function createSellerUser(string $email): User
    {
        $user = User::create([
            'name' => 'QA Seller',
            'email' => $email,
            'password' => 'password123',
            'is_active' => true,
        ]);
        Seller::create(['user_id' => $user->id]);
        return $user;
    }

    private function createShopper(string $email): User
    {
        $user = User::create([
            'name' => 'QA User',
            'email' => $email,
            'password' => 'password123',
            'is_active' => true,
        ]);
        Shopper::create(['user_id' => $user->id]);
        return $user;
    }

    private function createStoreAndOwner(?string $email = null): Store
    {
        $sellerUser = $email
            ? User::create(['name' => 'Seller', 'email' => $email, 'password' => 'password123'])
            : User::create(['name' => 'Seller', 'email' => 'store-owner@example.test', 'password' => 'password123']);
        $seller = Seller::create(['user_id' => $sellerUser->id]);
        $store = Store::create([
            'seller_id' => $seller->id,
            'name' => 'QA Store '.uniqid(),
            'slug' => 'qa-store-'.uniqid(),
            'city' => 'Casablanca',
        ]);
        return $store;
    }

    private function createProduct(Store $store): Product
    {
        $product = Product::create([
            'Id_stores' => $store->Id_stores,
            'name' => 'QA Product',
            'price' => 100,
            'stock' => 10,
            'status' => 'active',
        ]);
        ProductVariant::create([
            'product_id' => $product->id,
            'option_name' => 'color',
            'option_value' => 'Black',
            'stock' => 10,
        ]);
        return $product;
    }
}
