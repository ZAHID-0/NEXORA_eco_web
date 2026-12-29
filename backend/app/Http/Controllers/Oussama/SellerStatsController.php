<?php

namespace App\Http\Controllers\Oussama;

use App\Http\Controllers\Controller;
use App\Models\Zahid\Order;
use App\Models\Manal\Store;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class SellerStatsController extends Controller
{
    public function analytics(Request $request, $store)
    {
        $selectedStore = Store::find($store);
        if (! $selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        if (! $this->isStoreOwner($selectedStore->Id_stores, $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $orders = Order::where('store_id', $selectedStore->Id_stores)
            ->orderBy('created_at')
            ->get();

        $activeOrders = $orders->where('status', '!=', 'cancelled');
        $completedOrders = $orders->where('status', 'completed');

        $totalRevenue = round((float) $activeOrders->sum('total'), 2);
        $totalOrders = $activeOrders->count();
        $visitors = (int) ($selectedStore->visit_count ?? 0);
        $followers = (int) DB::table('store_follows')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->count();

        $conversion = $visitors > 0
            ? round(($totalOrders / $visitors) * 100, 1)
            : 0;

        $now = Carbon::now();
        $prevStart = $now->copy()->subDays(60);
        $currStart = $now->copy()->subDays(30);

        $currRevenue = (float) $activeOrders
            ->filter(fn (Order $o) => $o->created_at && $o->created_at->gte($currStart))
            ->sum('total');
        $prevRevenue = (float) $activeOrders
            ->filter(fn (Order $o) => $o->created_at && $o->created_at->gte($prevStart) && $o->created_at->lt($currStart))
            ->sum('total');
        $revenueChange = $prevRevenue > 0 ? round((($currRevenue - $prevRevenue) / $prevRevenue) * 100, 1) : 0;

        $currOrders = $activeOrders
            ->filter(fn (Order $o) => $o->created_at && $o->created_at->gte($currStart))
            ->count();
        $prevOrders = $activeOrders
            ->filter(fn (Order $o) => $o->created_at && $o->created_at->gte($prevStart) && $o->created_at->lt($currStart))
            ->count();
        $ordersChange = $prevOrders > 0 ? round((($currOrders - $prevOrders) / $prevOrders) * 100, 1) : 0;

        // Build 30-day revenue series (oldest -> newest)
        $revenueLast30Days = [];
        for ($i = 29; $i >= 0; $i--) {
            $day = $now->copy()->subDays($i)->format('Y-m-d');
            $dayTotal = $activeOrders
                ->filter(fn (Order $o) => $o->created_at && $o->created_at->format('Y-m-d') === $day)
                ->sum('total');
            $revenueLast30Days[] = round((float) $dayTotal, 2);
        }

        // Build 12-month revenue series (oldest -> newest)
        $revenueLast12Months = [];
        for ($i = 11; $i >= 0; $i--) {
            $monthDate = $now->copy()->startOfMonth()->subMonths($i);
            $monthKey = $monthDate->format('Y-m');
            $monthTotal = $activeOrders
                ->filter(fn (Order $o) => $o->created_at && $o->created_at->format('Y-m') === $monthKey)
                ->sum('total');
            $revenueLast12Months[] = [
                'month' => $monthDate->format('M'),
                'value' => round((float) $monthTotal, 2),
            ];
        }

        // Top cities derived from real order shipping cities
        $cityCounts = $activeOrders
            ->map(fn (Order $o) => trim((string) ($o->shipping_city ?: '')))
            ->filter()
            ->countBy()
            ->sortDesc()
            ->take(5);
        $cityTotal = max(1, (int) $cityCounts->sum());
        $topCities = $cityCounts
            ->map(fn (int $count, string $city) => [
                'city' => $city,
                'percent' => (int) round(($count / $cityTotal) * 100),
            ])
            ->values()
            ->all();

        // Order status breakdown for the distribution chart
        $statusCounts = [
            'Processing' => $orders->where('status', 'processing')->count(),
            'Shipped' => $orders->where('status', 'shipped')->count(),
            'Completed' => $orders->where('status', 'completed')->count(),
            'Cancelled' => $orders->where('status', 'cancelled')->count(),
        ];
        $allOrdersCount = max(1, $orders->count());
        $trafficSources = [];
        foreach ($statusCounts as $label => $count) {
            if ($count > 0) {
                $trafficSources[] = [
                    'source' => $label,
                    'percent' => (int) round(($count / $allOrdersCount) * 100),
                ];
            }
        }

        $funnel = [
            ['step' => 'Store visits', 'value' => $visitors],
            ['step' => 'Followers', 'value' => $followers],
            ['step' => 'Orders placed', 'value' => $totalOrders],
            ['step' => 'Completed orders', 'value' => $completedOrders->count()],
        ];

        return response()->json([
            'storeId' => (string) $selectedStore->Id_stores,
            'followers' => $followers,
            'kpis' => [
                'revenue' => ['value' => $totalRevenue, 'change' => $revenueChange],
                'orders' => ['value' => $totalOrders, 'change' => $ordersChange],
                'visitors' => ['value' => $visitors, 'change' => 0],
                'conversion' => ['value' => $conversion, 'change' => 0],
            ],
            'revenueLast30Days' => $revenueLast30Days,
            'revenueLast12Months' => $revenueLast12Months,
            'trafficSources' => $trafficSources,
            'funnel' => $funnel,
            'topCities' => $topCities,
        ]);
    }

    public function customers(Request $request, $store)
    {
        $selectedStore = Store::find($store);
        if (! $selectedStore) {
            return response()->json(['errorMsg' => 'Store not found'], 404);
        }

        if (! $this->isStoreOwner($selectedStore->Id_stores, $request->user()->id)) {
            return response()->json(['errorMsg' => 'Forbidden'], 403);
        }

        $orders = Order::where('store_id', $selectedStore->Id_stores)
            ->orderByDesc('created_at')
            ->get();

        $userIdsFromOrders = $orders->pluck('user_id')->filter()->unique()->all();
        $followRows = DB::table('store_follows')
            ->where('Id_stores', $selectedStore->Id_stores)
            ->get()
            ->keyBy('user_id');

        $allUserIds = array_values(array_unique(array_merge($userIdsFromOrders, $followRows->keys()->all())));

        if ($allUserIds === []) {
            return response()->json(['customers' => []]);
        }

        $users = DB::table('users')
            ->whereIn('id', $allUserIds)
            ->get(['id', 'name', 'email', 'created_at'])
            ->keyBy('id');

        $defaultCities = DB::table('addresses')
            ->whereIn('user_id', $allUserIds)
            ->orderByDesc('is_default')
            ->get(['user_id', 'city'])
            ->groupBy('user_id')
            ->map(fn ($rows) => (string) ($rows->first()->city ?? ''));

        $customers = [];
        foreach ($allUserIds as $userId) {
            $user = $users->get($userId);
            if (! $user) {
                continue;
            }

            $userOrders = $orders->where('user_id', $userId);
            $activeUserOrders = $userOrders->where('status', '!=', 'cancelled');
            $latestOrder = $userOrders->first();
            $followRow = $followRows->get($userId);

            $city = trim((string) ($latestOrder?->shipping_city ?: $defaultCities->get($userId, ''))) ?: 'Unknown';

            $customers[] = [
                'id' => (string) $user->id,
                'storeId' => (string) $selectedStore->Id_stores,
                'name' => $user->name,
                'email' => $user->email,
                'city' => $city,
                'type' => $userOrders->isNotEmpty() ? 'customer' : 'follower',
                'orders' => $activeUserOrders->count(),
                'totalSpent' => round((float) $activeUserOrders->sum('total'), 2),
                'lastOrder' => $latestOrder?->created_at?->format('Y-m-d'),
                'joinedAt' => $followRow?->created_at
                    ? Carbon::parse($followRow->created_at)->format('Y-m-d')
                    : Carbon::parse($user->created_at)->format('Y-m-d'),
            ];
        }

        usort($customers, fn ($a, $b) => $b['totalSpent'] <=> $a['totalSpent']);

        return response()->json(['customers' => $customers]);
    }

    private function isStoreOwner(int $storeId, int $userId): bool
    {
        return DB::table('store_owners')
            ->where('Id_stores', $storeId)
            ->where('user_id', $userId)
            ->exists();
    }
}
