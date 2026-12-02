import { useState } from 'react';
import { Edit3, Eye, EyeOff, PlusCircle, Search, Trash2 } from 'lucide-react';
import noResultsSvg from '../../../assets/illustrations/no-results.svg';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import SellerLayout from '../../../components/oussama/SellerLayout';
import { SellerProvider } from '../../../contexts/oussama/SellerContext';
import { useSeller } from '../../../contexts/oussama/sellerStore';
import type { SellerProduct } from '../../../contexts/oussama/sellerStore';

type StatusFilter = 'all' | 'active' | 'draft' | 'low-stock' | 'out-of-stock';

const labelColors: Record<string, string> = {
  Bestseller: 'bg-blue-100 text-blue-700',
  New: 'bg-green-100 text-green-700',
  'Almost gone': 'bg-orange-100 text-orange-700',
  'Clean beauty': 'bg-pink-100 text-pink-700',
  'Small batch': 'bg-purple-100 text-purple-700',
  'Member favorite': 'bg-yellow-100 text-yellow-700',
};

function ProductsContent() {
  const {
    products,
    goToPage,
    setEditingProduct,
    deleteProduct,
    toggleProductStatus,
  } = useSeller();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [page, setPage] = useState<number>(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const perPage = 6;
  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];

  const counts = {
    all: products.length,
    active: products.filter((p) => p.status === 'active').length,
    draft: products.filter((p) => p.status === 'draft').length,
    'low-stock': products.filter((p) => p.stock > 0 && p.stock <= 10).length,
    'out-of-stock': products.filter((p) => p.stock === 0).length,
  };

  const filteredProducts = products
    .filter((product) => {
      if (statusFilter === 'active' && product.status !== 'active') return false;
      if (statusFilter === 'draft' && product.status !== 'draft') return false;
      if (statusFilter === 'low-stock' && !(product.stock > 0 && product.stock <= 10)) {
        return false;
      }
      if (statusFilter === 'out-of-stock' && product.stock !== 0) return false;
      if (categoryFilter !== 'All' && product.category !== categoryFilter) return false;

      const q = search.trim().toLowerCase();
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !product.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'stock-asc') return a.stock - b.stock;
      return b.createdAt.localeCompare(a.createdAt);
    });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const safePage = Math.min(page, totalPages);
  const shownProducts = filteredProducts.slice((safePage - 1) * perPage, safePage * perPage);

  const handleEdit = (product: SellerProduct) => {
    setEditingProduct(product);
    goToPage('add-product');
  };

  const handleResetFilters = () => {
    setStatusFilter('all');
    setSearch('');
    setCategoryFilter('All');
    setSortBy('newest');
    setPage(1);
  };

  const tabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'active', label: 'Active', count: counts.active },
    { id: 'draft', label: 'Draft', count: counts.draft },
    { id: 'low-stock', label: 'Low Stock', count: counts['low-stock'] },
    { id: 'out-of-stock', label: 'Out of Stock', count: counts['out-of-stock'] },
  ];

  return (
    <SellerLayout currentPage="products">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary">
              Catalog Management
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
              Store Products
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Manage pricing, stock levels, and product visibility.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              goToPage('add-product');
            }}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-xs font-bold px-4 py-2.5 rounded-lg self-start sm:self-auto cursor-pointer"
          >
            <PlusCircle size={15} />
            <span>Add New Product</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-primary'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="seller-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products by name or category..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-gray-50 border border-gray-200 text-xs outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 px-3 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-9 px-3 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="stock-asc">Stock: Low to High</option>
            </select>
          </div>
        </div>

        {shownProducts.length === 0 ? (
          <div className="seller-card p-10 text-center space-y-3">
            <img src={noResultsSvg} alt="No products found" className="w-28 h-28 mx-auto" />
            <h3 className="text-base font-bold text-gray-900">No matching products</h3>
            <p className="text-xs text-gray-500">
              Try adjusting your search or status filter.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="seller-card overflow-hidden">
            <div className="seller-table-wrap">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-[0.7rem] font-bold uppercase text-gray-500">
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {shownProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
                            onError={(e) => {
                              e.currentTarget.src = productPlaceholder;
                            }}
                          />
                          <div>
                            <p className="font-bold text-gray-900 text-sm">{product.name}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {product.label && (
                                <span
                                  className={`text-[0.65rem] font-bold px-2 py-0.5 rounded-full ${
                                    labelColors[product.label] ?? 'bg-gray-100 text-gray-600'
                                  }`}
                                >
                                  {product.label}
                                </span>
                              )}
                              {product.colors.length > 0 && (
                                <span className="text-[0.7rem] text-gray-400">
                                  {product.colors.join(', ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-semibold text-gray-600">
                        {product.category}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-bold text-gray-900">{product.price} Mad</span>
                        {product.oldPrice && (
                          <span className="ml-2 text-gray-400 line-through">
                            {product.oldPrice} Mad
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {product.stock === 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-bold text-[0.7rem]">
                            Out of stock
                          </span>
                        ) : product.stock <= 10 ? (
                          <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-bold text-[0.7rem]">
                            {product.stock} left
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-bold text-[0.7rem]">
                            {product.stock} in stock
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => toggleProductStatus(product.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[0.7rem] font-bold cursor-pointer ${
                            product.status === 'active'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {product.status === 'active' ? (
                            <Eye size={12} />
                          ) : (
                            <EyeOff size={12} />
                          )}
                          <span>{product.status === 'active' ? 'Active' : 'Draft'}</span>
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                deleteProduct(product.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded bg-red-600 text-white font-bold text-[0.7rem] cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded border border-gray-200 text-gray-600 font-semibold text-[0.7rem] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(product)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:border-primary hover:text-primary font-semibold cursor-pointer"
                            >
                              <Edit3 size={13} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-red-600 hover:border-red-300 hover:bg-red-50 font-semibold cursor-pointer"
                            >
                              <Trash2 size={13} />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
                <span className="text-xs text-gray-500">
                  Page {safePage} of {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </SellerLayout>
  );
}

function Products() {
  return (
    <SellerProvider>
      <ProductsContent />
    </SellerProvider>
  );
}

export default Products;
