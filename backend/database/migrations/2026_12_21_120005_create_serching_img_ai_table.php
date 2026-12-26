<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('serching_img_ai', function (Blueprint $table) {
            $table->uuid('id_serching')->primary();
            $table->string('image_url')->nullable();
            $table->string('query_text')->nullable();
            $table->string('status', 50)->default('pending');
            $table->integer('results_count')->default(0);
            $table->timestamps();
            $table->foreignId('Id_USER')->constrained('users')->cascadeOnDelete();
        });
    }

    public function down()
    {
        Schema::dropIfExists('serching_img_ai');
    }
};
