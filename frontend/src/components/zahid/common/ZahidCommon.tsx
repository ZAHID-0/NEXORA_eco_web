import ClientHeader from '../../../layouts/ClientHeader';
import Footer from '../../../layouts/Footer';
import type {
  CategoryPillsProps,
  MarketplacePageProps,
  PaginationProps,
  ProductGridProps,
  StoreGridProps,
} from '../../../types/zahid';
import { ShoppingAssistant } from '../assistant/ShoppingAssistant';
import ProductCard from '../products/ProductCard';
import { StoreCard } from '../stores/ZahidStore';

export function MarketplacePage({ children }: MarketplacePageProps) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <ClientHeader />
      <main className="mx-auto mb-18 w-full max-w-[1440px] flex-1 px-5 sm:px-8 lg:px-20">
        {children}
      </main>
      <Footer />
      <ShoppingAssistant />
    </div>
  );
}

export function CategoryPills({ categories, selectedCategory, onSelect }: CategoryPillsProps) {
  return (
    <div className="my-6 flex flex-wrap items-center gap-3">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={selectedCategory === category}
          onClick={() => onSelect(category)}
          className={`rounded-full border-2 bg-white px-4 py-2 text-sm font-semibold hover:text-primary ${
            selectedCategory === category
              ? 'border-primary text-primary'
              : 'border-gray-200'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  return (
    <nav aria-label="Product pages" className="mt-10 flex items-center justify-center gap-2">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        Previous
      </button>
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
        <button
          key={page}
          type="button"
          aria-current={currentPage === page ? 'page' : undefined}
          onClick={() => onPageChange(page)}
          className={`h-8 w-8 rounded-lg text-xs ${
            currentPage === page
              ? 'bg-primary font-bold text-white'
              : 'border border-gray-200 bg-white font-semibold text-gray-700 hover:border-primary'
          }`}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  );
}

export function ProductGrid({ products, columns = 4 }: ProductGridProps) {
  const gridColumns = columns === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

  return (
    <div className={`grid ${gridColumns} gap-5`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

export function StoreGrid({ stores, ranked = false }: StoreGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stores.map((store, index) => (
        <StoreCard
          key={store.id}
          store={store}
          rank={ranked ? index + 1 : undefined}
        />
      ))}
    </div>
  );
}
