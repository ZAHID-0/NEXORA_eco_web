<?php

namespace Tests\Feature\Oussama;

use App\Models\Zahid\User;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OussamaSellerHubTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Create temporary test schemas for shared tables not yet migrated in repo.
        if (!Schema::hasTable('stores')) {
            Schema::create('stores', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('owner_id')->nullable();
                $table->string('name');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('categories')) {
            Schema::create('categories', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('products')) {
            Schema::create('products', function (Blueprint $table) {
                $table->id();
                $table->foreignId('store_id')->constrained('stores')->cascadeOnDelete();
                $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
                $table->string('name');
                $table->text('description')->nullable();
                $table->decimal('price', 12, 2);
                $table->decimal('old_price', 12, 2)->nullable();
                $table->string('image_url')->nullable();
                $table->string('label')->nullable();
                $table->string('status')->default('active');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('product_variants')) {
            Schema::create('product_variants', function (Blueprint $table) {
                $table->id();
                $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
                $table->string('sku')->nullable()->unique();
                $table->string('option_name')->default('');
                $table->string('option_value')->default('');
                $table->unsignedInteger('stock')->default(0);
                $table->timestamps();
                $table->unique(['product_id', 'option_name', 'option_value']);
            });
        }

        if (!Schema::hasTable('store_owners')) {
            Schema::create('store_owners', function (Blueprint $table) {
                $table->foreignId('store_id')->constrained('stores')->cascadeOnDelete();
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->string('role')->default('manager');
                $table->timestamps();
                $table->primary(['store_id', 'user_id']);
            });
        }

        if (!Schema::hasTable('store_categories')) {
            Schema::create('store_categories', function (Blueprint $table) {
                $table->foreignId('store_id')->constrained('stores')->cascadeOnDelete();
                $table->foreignId('category_id')->constrained('categories')->cascadeOnDelete();
                $table->timestamps();
                $table->primary(['store_id', 'category_id']);
            });
        }

        if (!Schema::hasTable('store_follows')) {
            Schema::create('store_follows', function (Blueprint $table) {
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('store_id')->constrained('stores')->cascadeOnDelete();
                $table->timestamp('created_at')->useCurrent();
                $table->primary(['user_id', 'store_id']);
            });
        }

        if (!Schema::hasTable('product_likes')) {
            Schema::create('product_likes', function (Blueprint $table) {
                $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
                $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
                $table->timestamp('created_at')->useCurrent();
                $table->primary(['user_id', 'product_id']);
            });
        }
    }

    private function createStoreWithOwner(): array
    {
        $owner = User::factory()->create();
        $storeId = DB::table('stores')->insertGetId([
            'owner_id' => $owner->id,
            'name' => 'Lumen Audio',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('store_owners')->insert([
            'store_id' => $storeId,
            'user_id' => $owner->id,
            'role' => 'owner',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $categoryId = DB::table('categories')->insertGetId([
            'name' => 'Tech',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return [$owner, $storeId, $categoryId];
    }

    public function test_owner_can_create_update_sync_variants_and_delete_product(): void
    {
        [$owner, $storeId, $categoryId] = $this->createStoreWithOwner();
        Sanctum::actingAs($owner);

        // Create product with 2 colors and stock 10 per color
        $createRes = $this->postJson("/api/stores/{$storeId}/products", [
            'name' => 'Studio Headphones',
            'category' => 'Tech',
            'price' => 299,
            'oldPrice' => 399,
            'stock' => 10,
            'colors' => ['Black', 'Blue'],
            'image' => '/images/products/headphones.webp',
            'status' => 'active',
        ]);

        $createRes->assertStatus(201);
        $productId = $createRes->json('id');
        $this->assertCount(2, $createRes->json('variants'));

        // Update name only -> variants & stock preserved
        $this->putJson("/api/stores/{$storeId}/products/{$productId}", [
            'name' => 'Studio Headphones Pro',
        ])->assertStatus(200);
        $this->assertDatabaseHas('product_variants', [
            'product_id' => $productId,
            'option_value' => 'Black',
            'stock' => 10,
        ]);

        // Update colors without stock -> keeps Black (10), removes Blue, adds Green (0)
        $this->putJson("/api/stores/{$storeId}/products/{$productId}", [
            'colors' => ['Black', 'Green'],
        ])->assertStatus(200);
        $this->assertDatabaseMissing('product_variants', [
            'product_id' => $productId,
            'option_value' => 'Blue',
        ]);
        $this->assertDatabaseHas('product_variants', [
            'product_id' => $productId,
            'option_value' => 'Black',
            'stock' => 10,
        ]);
        $this->assertDatabaseHas('product_variants', [
            'product_id' => $productId,
            'option_value' => 'Green',
            'stock' => 0,
        ]);

        // Empty colors -> single default variant
        $this->putJson("/api/stores/{$storeId}/products/{$productId}", [
            'colors' => [],
            'stock' => 5,
        ])->assertStatus(200);
        $this->assertDatabaseCount('product_variants', 1);
        $this->assertDatabaseHas('product_variants', [
            'product_id' => $productId,
            'option_name' => '',
            'option_value' => '',
            'stock' => 5,
        ]);

        // Delete product -> cascades to variants
        $this->deleteJson("/api/stores/{$storeId}/products/{$productId}")->assertStatus(200);
        $this->assertDatabaseCount('products', 0);
        $this->assertDatabaseCount('product_variants', 0);
    }

    public function test_invalid_product_and_cross_store_or_unauthorized_access(): void
    {
        [$owner, $storeId, $categoryId] = $this->createStoreWithOwner();
        $outsider = User::factory()->create();

        Sanctum::actingAs($outsider);
        $this->postJson("/api/stores/{$storeId}/products", [
            'name' => 'Blocked',
            'category_id' => $categoryId,
            'price' => 100,
        ])->assertStatus(403);

        Sanctum::actingAs($owner);
        $this->postJson("/api/stores/{$storeId}/products", [
            'name' => 'Bad Price',
            'category_id' => $categoryId,
            'price' => 0,
        ])->assertStatus(422);

        $product = $this->postJson("/api/stores/{$storeId}/products", [
            'name' => 'Valid',
            'category_id' => $categoryId,
            'price' => 100,
        ])->assertStatus(201)->json('id');

        $otherStoreId = DB::table('stores')->insertGetId([
            'owner_id' => $owner->id,
            'name' => 'Other Store',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->putJson("/api/stores/{$otherStoreId}/products/{$product}", [
            'name' => 'Cross Store',
        ])->assertStatus(404);
    }

    public function test_owner_manager_permissions_and_last_owner_protection(): void
    {
        [$owner, $storeId] = $this->createStoreWithOwner();
        $manager = User::factory()->create();
        $candidate = User::factory()->create();

        Sanctum::actingAs($owner);
        $this->postJson("/api/stores/{$storeId}/owners/{$manager->id}", [
            'role' => 'manager',
        ])->assertStatus(201);

        // Last-owner protection: manager exists, but only 1 owner -> cannot remove owner
        $this->deleteJson("/api/stores/{$storeId}/owners/{$owner->id}")
            ->assertStatus(422);

        // Manager cannot manage ownership
        Sanctum::actingAs($manager);
        $this->postJson("/api/stores/{$storeId}/owners/{$candidate->id}", [
            'role' => 'owner',
        ])->assertStatus(403);

        $this->deleteJson("/api/stores/{$storeId}/owners/{$owner->id}")
            ->assertStatus(403);

        // Owner can remove manager
        Sanctum::actingAs($owner);
        $this->deleteJson("/api/stores/{$storeId}/owners/{$manager->id}")
            ->assertStatus(200);
    }

    public function test_store_categories_follows_and_product_likes(): void
    {
        [$owner, $storeId, $categoryId] = $this->createStoreWithOwner();
        $shopper = User::factory()->create();

        Sanctum::actingAs($owner);
        $this->postJson("/api/stores/{$storeId}/categories/{$categoryId}")->assertStatus(201);
        $this->postJson("/api/stores/{$storeId}/categories/{$categoryId}")->assertStatus(201);
        $this->assertDatabaseCount('store_categories', 1);
        $this->deleteJson("/api/stores/{$storeId}/categories/{$categoryId}")->assertStatus(200);
        $this->assertDatabaseCount('store_categories', 0);

        $productId = $this->postJson("/api/stores/{$storeId}/products", [
            'name' => 'Speaker',
            'category_id' => $categoryId,
            'price' => 199,
        ])->assertStatus(201)->json('id');

        Sanctum::actingAs($shopper);
        $this->postJson("/api/stores/{$storeId}/follow")->assertStatus(201);
        $this->postJson("/api/stores/{$storeId}/follow")->assertStatus(201);
        $this->assertDatabaseCount('store_follows', 1);
        $this->deleteJson("/api/stores/{$storeId}/follow")->assertStatus(200);
        $this->assertDatabaseCount('store_follows', 0);

        $this->postJson("/api/products/{$productId}/like")->assertStatus(201);
        $this->postJson("/api/products/{$productId}/like")->assertStatus(201);
        $this->assertDatabaseCount('product_likes', 1);
        $this->deleteJson("/api/products/{$productId}/like")->assertStatus(200);
        $this->assertDatabaseCount('product_likes', 0);
    }
}
