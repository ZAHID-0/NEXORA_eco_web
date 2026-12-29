<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_categories', function (Blueprint $table) {
            $table->unsignedBigInteger('Id_stores');
            $table->unsignedBigInteger('Id_categories');
            $table->timestamp('created_at')->nullable();

            $table->foreign('Id_stores')
                ->references('Id_stores')
                ->on('stores')
                ->cascadeOnDelete();

            $table->foreign('Id_categories')
                ->references('Id_categories')
                ->on('categories')
                ->cascadeOnDelete();

            $table->unique(['Id_stores', 'Id_categories']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_categories');
    }
};
