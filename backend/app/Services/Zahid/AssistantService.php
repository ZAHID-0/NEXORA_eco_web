<?php

namespace App\Services\Zahid;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\Process\Process;
use Throwable;

class AssistantService
{
    public function reply(string $message, array $history = []): array
    {
        $stores = $this->loadCatalog('stores', 'stores.json');
        $products = $this->loadCatalog('products', 'products.json');

        $payload = json_encode([
            'message' => $message,
            'history' => $history,
            'stores' => $stores,
            'products' => $products,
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

    private function loadCatalog(string $table, string $jsonFile): array
    {
        $merged = [];

        // 1) Load temporary fake JSON test data from Zahid's frontend folder.
        $jsonPath = dirname(base_path()).DIRECTORY_SEPARATOR.'frontend'.DIRECTORY_SEPARATOR.'src'.DIRECTORY_SEPARATOR.'data'.DIRECTORY_SEPARATOR.'zahid'.DIRECTORY_SEPARATOR.$jsonFile;
        if (is_file($jsonPath)) {
            $decoded = json_decode((string) file_get_contents($jsonPath), true);
            if (is_array($decoded)) {
                foreach ($decoded as $row) {
                    $id = (string) ($row['id'] ?? '');
                    if ($id !== '') {
                        $merged[$id] = $row;
                    }
                }
            }
        }

        // 2) Merge real database rows on top (DB wins when IDs match).
        if (Schema::hasTable($table)) {
            foreach (DB::table($table)->get() as $row) {
                $data = (array) $row;
                $id = (string) ($data['id'] ?? '');
                if ($id !== '') {
                    $merged[$id] = $data;
                }
            }
        }

        return array_values($merged);
    }

    private function attachDetails(array $result, array $stores, array $products): array
    {
        $storeMap = [];
        foreach ($stores as $store) {
            $storeMap[(string) ($store['id'] ?? '')] = $store;
        }

        $productMap = [];
        foreach ($products as $product) {
            $productMap[(string) ($product['id'] ?? '')] = $product;
        }

        $result['stores'] = collect($result['stores'] ?? [])
            ->map(static function ($item) use ($storeMap) {
                $id = (string) ($item['id'] ?? '');
                $store = $storeMap[$id] ?? null;
                if (! $store) {
                    return null;
                }

                return [
                    'id' => $id,
                    'name' => $store['name'] ?? '',
                    'category' => $store['category'] ?? '',
                    'city' => $store['city'] ?? '',
                    'logo' => $store['logo'] ?? ($store['logo_url'] ?? ''),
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

                $storeId = (string) ($product['storeId'] ?? ($product['store_id'] ?? ''));

                return [
                    'id' => $id,
                    'name' => $product['name'] ?? '',
                    'price' => $product['price'] ?? 0,
                    'oldPrice' => $product['oldPrice'] ?? ($product['old_price'] ?? null),
                    'image' => $product['image'] ?? ($product['image_url'] ?? ''),
                    'stock' => $product['stock'] ?? 0,
                    'storeName' => $storeMap[$storeId]['name'] ?? '',
                    'reason' => $item['reason'] ?? '',
                ];
            })
            ->filter()
            ->values()
            ->all();

        return $result;
    }
}
