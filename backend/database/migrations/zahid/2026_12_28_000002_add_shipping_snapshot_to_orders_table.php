<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('shipping_name')->nullable()->after('country');
            $table->string('shipping_street')->nullable()->after('shipping_name');
            $table->string('shipping_city')->nullable()->after('shipping_street');
            $table->string('shipping_postal_code', 30)->nullable()->after('shipping_city');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'shipping_name',
                'shipping_street',
                'shipping_city',
                'shipping_postal_code',
            ]);
        });
    }
};
