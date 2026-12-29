<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_follows', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedBigInteger('Id_stores');
            $table->timestamp('created_at')->nullable();

            $table->foreign('Id_stores')
                ->references('Id_stores')
                ->on('stores')
                ->cascadeOnDelete();

            $table->unique(['user_id', 'Id_stores']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_follows');
    }
};
