<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->unsignedBigInteger('Id_categories')->nullable()->after('seller_id');
            $table->foreign('Id_categories')
                ->references('Id_categories')
                ->on('categories')
                ->nullOnDelete();
        });

        if (Schema::hasTable('store_categories')) {
            $singleCategoryAssignments = DB::table('store_categories')
                ->select('Id_stores', DB::raw('MIN(Id_categories) as Id_categories'))
                ->groupBy('Id_stores')
                ->havingRaw('COUNT(*) = 1')
                ->get();

            foreach ($singleCategoryAssignments as $assignment) {
                DB::table('stores')
                    ->where('Id_stores', $assignment->Id_stores)
                    ->whereNull('Id_categories')
                    ->update(['Id_categories' => $assignment->Id_categories]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('stores', function (Blueprint $table) {
            $table->dropForeign(['Id_categories']);
            $table->dropColumn('Id_categories');
        });
    }
};
