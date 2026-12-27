<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('Id_stores');
            $table->unsignedBigInteger('Id_categories')->nullable();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('price', 12, 2);
            $table->decimal('old_price', 12, 2)->nullable();
            $table->integer('stock')->default(0);
            $table->longText('image_url')->nullable();
            $table->string('label')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();

            $table->foreign('Id_stores')
                ->references('Id_stores')
                ->on('stores')
                ->cascadeOnDelete();

            $table->foreign('Id_categories')
                ->references('Id_categories')
                ->on('categories')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
