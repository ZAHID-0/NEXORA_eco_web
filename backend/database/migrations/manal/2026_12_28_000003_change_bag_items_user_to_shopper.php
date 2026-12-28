<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('bag_items') || ! Schema::hasColumn('bag_items', 'user_id')) {
            return;
        }

        $this->rebuild('shopper_id', 'shoppers', 'user_id', 'id');
    }

    public function down(): void
    {
        if (! Schema::hasTable('bag_items') || ! Schema::hasColumn('bag_items', 'shopper_id')) {
            return;
        }

        $this->rebuild('user_id', 'users', 'id', 'user_id');
    }

    private function rebuild(
        string $ownerColumn,
        string $ownerTable,
        string $shopperJoinColumn,
        string $ownerSelectColumn
    ): void {
        $temporaryTable = 'bag_items_rebuilt';

        if (Schema::hasTable($temporaryTable)) {
            throw new RuntimeException("Cannot rebuild bag_items because {$temporaryTable} already exists.");
        }

        $bagOwnerColumn = $ownerColumn === 'shopper_id' ? 'user_id' : 'shopper_id';
        $mappedCount = DB::table('bag_items')
            ->join('shoppers', 'shoppers.'.$shopperJoinColumn, '=', 'bag_items.'.$bagOwnerColumn)
            ->count();

        if ($mappedCount !== DB::table('bag_items')->count()) {
            throw new RuntimeException('Every bag item must belong to an existing shopper.');
        }

        Schema::create($temporaryTable, function (Blueprint $table) use ($ownerColumn, $ownerTable) {
            $table->id();
            $table->foreignId($ownerColumn)->constrained($ownerTable)->cascadeOnDelete();
            $table->foreignId('product_variant_id')->constrained('product_variants')->cascadeOnDelete();
            $table->timestamps();
            $table->unique([$ownerColumn, 'product_variant_id']);
        });

        DB::table('bag_items')
            ->join('shoppers', 'shoppers.'.$shopperJoinColumn, '=', 'bag_items.'.$bagOwnerColumn)
            ->select([
                'bag_items.id',
                DB::raw('shoppers.'.$ownerSelectColumn.' as owner_id'),
                'bag_items.product_variant_id',
                'bag_items.created_at',
                'bag_items.updated_at',
            ])
            ->chunkById(500, function ($items) use ($temporaryTable, $ownerColumn) {
                $rows = [];

                foreach ($items as $item) {
                    $rows[] = [
                        'id' => $item->id,
                        $ownerColumn => $item->owner_id,
                        'product_variant_id' => $item->product_variant_id,
                        'created_at' => $item->created_at,
                        'updated_at' => $item->updated_at,
                    ];
                }

                DB::table($temporaryTable)->insert($rows);
            }, 'bag_items.id', 'id');

        Schema::drop('bag_items');
        Schema::rename($temporaryTable, 'bag_items');
    }
};
