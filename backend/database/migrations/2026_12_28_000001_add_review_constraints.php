<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            $table->foreign('Id_products')
                ->references('id')
                ->on('products')
                ->cascadeOnDelete();
            $table->unique(['Id_USER', 'Id_products']);
        });
    }

    public function down(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            $table->dropUnique(['Id_USER', 'Id_products']);
            $table->dropForeign(['Id_products']);
        });
    }
};
