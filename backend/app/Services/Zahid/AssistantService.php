<?php

namespace App\Services\Zahid;

use Illuminate\Support\Facades\DB;
use Symfony\Component\Process\Process;
use Throwable;

class AssistantService
{
    public function reply(string $message, array $history = []): array
    {
        $stores = DB::table('stores')
            ->get(['Id_stores', 'name', 'city', 'description', 'logo_url', 'shipping_policy', 'visit_count'])
            ->map(static fn ($row) => [
                'id' => (string) $row->Id_stores,
                'name' => $row->name,
                'city' => $row->city,
                'description' => $row->description ?? '',
                'logo' => $row->logo_url ?? '',
                'shipping' => $row->shipping_policy ?? '',
                'visits' => (int) ($row->visit_count ?? 0),
            ])
            ->all();

        $products = DB::table('products')
            ->where('status', 'active')
            ->get(['id', 'Id_stores', 'name', 'price', 'old_price', 'stock', 'image_url', 'label', 'description'])
            ->map(static fn ($row) => [
                'id' => (string) $row->id,
                'storeId' => (string) $row->Id_stores,
                'name' => $row->name,
                'price' => (float) $row->price,
                'oldPrice' => $row->old_price !== null ? (float) $row->old_price : null,
                'stock' => (int) $row->stock,
                'image' => $row->image_url ?? '',
                'label' => $row->label,
                'description' => $row->description ?? '',
            ])
            ->all();

        // Send compact catalog (without image URLs/base64) to keep AI fast and cheap.
        $aiStores = array_map(static fn ($s) => [
            'id' => $s['id'],
            'name' => $s['name'],
            'city' => $s['city'],
            'description' => $s['description'],
        ], $stores);

        $aiProducts = array_map(static fn ($p) => [
            'id' => $p['id'],
            'storeId' => $p['storeId'],
            'name' => $p['name'],
            'price' => $p['price'],
            'stock' => $p['stock'],
            'label' => $p['label'],
            'description' => $p['description'],
        ], $products);

        $payload = json_encode([
            'message' => $message,
            'history' => $history,
            'stores' => $aiStores,
            'products' => $aiProducts,
        ]);

        $script = app_path('Services/Zahid/ai_assistant.py');
        $binaries = PHP_OS_FAMILY === 'Windows' ? ['python', 'py', 'python3'] : ['python3', 'python'];
        $env = array_filter([
            'OPENROUTER_API_KEY' => env('OPENROUTER_API_KEY'),
            'OPENROUTER_MODEL' => env('OPENROUTER_MODEL'),
            'APP_URL' => env('APP_URL'),
        ]);

        foreach ($binaries as $binary) {
            try {
                $process = new Process([$binary, $script], null, $env ?: null, $payload, 25);
                $process->run();

                if ($process->isSuccessful()) {
                    $result = json_decode($process->getOutput(), true);
                    if (is_array($result) && isset($result['reply'])) {
                        return $this->attachDetails($result, $stores, $products);
                    }
                }
            } catch (Throwable) {
                continue;
            }
        }

        return [
            'reply' => 'The shopping assistant is temporarily unavailable.',
            'suggestionType' => 'none',
            'products' => [],
            'stores' => [],
            'engine' => 'fallback',
        ];
    }

    private function attachDetails(array $result, array $stores, array $products): array
    {
        $storeMap = array_column($stores, null, 'id');
        $productMap = array_column($products, null, 'id');

        $result['stores'] = collect($result['stores'] ?? [])
            ->map(static function ($item) use ($storeMap) {
                $id = (string) ($item['id'] ?? '');
                $store = $storeMap[$id] ?? null;
                if (! $store) {
                    return null;
                }

                return [
                    'id' => $id,
                    'name' => $store['name'],
                    'category' => 'Independent store',
                    'city' => $store['city'],
                    'logo' => $store['logo'],
                    'reason' => $item['reason'] ?? '',
                ];
            })
            ->filter()
            ->values()
            ->all();

        $result['products'] = collect($result['products'] ?? [])
            ->map(static function ($item) use ($productMap, $storeMap) {
                $id = (string) ($item['id'] ?? '');
                $product = $productMap[$id] ?? null;
                if (! $product) {
                    return null;
                }

                return [
                    'id' => $id,
                    'name' => $product['name'],
                    'price' => $product['price'],
                    'oldPrice' => $product['oldPrice'],
                    'image' => $product['image'],
                    'stock' => $product['stock'],
                    'storeName' => $storeMap[$product['storeId']]['name'] ?? '',
                    'reason' => $item['reason'] ?? '',
                ];
            })
            ->filter()
            ->values()
            ->all();

        return $result;
    }
}
