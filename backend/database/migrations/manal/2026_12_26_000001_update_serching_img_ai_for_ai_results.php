<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('serching_img_ai', function (Blueprint $table) {
            $table->string('image_path')->nullable()->after('image_url');
            $table->text('ai_description')->nullable()->after('query_text');
            $table->string('ai_category', 100)->nullable()->after('ai_description');
            $table->json('ai_keywords')->nullable()->after('ai_category');
            $table->json('ai_colors')->nullable()->after('ai_keywords');
            $table->string('ai_provider', 50)->nullable()->after('ai_colors');
            $table->json('ai_response')->nullable()->after('ai_provider');
            $table->json('matched_product_ids')->nullable()->after('results_count');
            $table->text('error_message')->nullable()->after('matched_product_ids');
            $table->unsignedBigInteger('Id_USER')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('serching_img_ai', function (Blueprint $table) {
            $table->dropColumn([
                'image_path',
                'ai_description',
                'ai_category',
                'ai_keywords',
                'ai_colors',
                'ai_provider',
                'ai_response',
                'matched_product_ids',
                'error_message',
            ]);
            $table->unsignedBigInteger('Id_USER')->nullable(false)->change();
        });
    }
};
