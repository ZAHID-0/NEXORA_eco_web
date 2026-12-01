import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Pagination from '../../../components/oussama/common/Pagination';
import SellerLayout from '../../../components/oussama/common/SellerLayout';
import ProductsTable from '../../../components/oussama/products/ProductsTable';
import StatusTabs from '../../../components/oussama/products/StatusTabs';
import {
  deleteSellerProduct,
  getSellerProducts,
  updateSellerProduct,
} from '../../../services/oussama/productService';
import { getSellerStore } from '../../../services/oussama/storeService';
import type { Product } from '../../../services/oussama/types';

export default function Products() {
  const navigate = useNavigate();
  const store = getSellerStore();

  const [products, setProducts] = useState<Product[]>(() => getSellerProducts(store.id));
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

  const perPage = 6;

  const counts = {
    all: products.length,
    active: products.filter((p) => p.status === 'active').length,
    draft: products.filter((p) => p.status === 'draft').length,
    lowStock: products.filter((p) => p.stock > 0 && p.stock <= 10).length,
    outOfStock: products.filter((p) => p.stock === 0).length,
  };

  const query = search.trim().toLowerCase();

  const filteredProducts = products
    .filter((p) => {
      if (tab === 'active' && p.status !== 'active') return false;
      if (tab === 'draft' && p.status !== 'draft') return false;
      if (tab === 'low_stock' && !(p.stock > 0 && p.stock <= 10)) return false;
      if (tab === 'out_of_stock' && p.stock !== 0) return false;
      if (
        query &&
        !p.name.toLowerCase().includes(query) &&
        !p.category.toLowerCase().includes(query)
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
  const currentPage = Math.min(page, totalPages);
  const shownProducts = filteredProducts.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const handleEdit = (product: Product) => {
    navigate(`/seller/products/new?edit=${product.id}`);
  };

  const handleToggleStatus = (product: Product) => {
    const nextStatus = product.status === 'active' ? 'draft' : 'active';
    updateSellerProduct(product.id, { status: nextStatus });
    setProducts(getSellerProducts(store.id));
    toast.success(`${product.name} is now ${nextStatus}`);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteSellerProduct(pendingDelete.id);
    setProducts(getSellerProducts(store.id));
    toast.success(`Deleted "${pendingDelete.name}"`);
    setPendingDelete(null);
  };

  return (
    <SellerLayout
      title="Products"
      subtitle="Manage your catalog, pricing, inventory levels, and product status."
      actions={
        <Link
          to="/seller/products/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-xs font-bold text-white"
        >
          <PlusCircle size={15} />
          Add product
        </Link>
      }
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <StatusTabs
          value={tab}
          onChange={(next) => {
            setTab(next);
            setPage(1);
          }}
          counts={counts}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products or category..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-white border border-gray-200 text-xs outline-none focus:border-primary"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-gray-700 outline-none focus:border-primary"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="stock-asc">Stock: Lowest first</option>
          </select>
        </div>
      </div>

      <ProductsTable
        products={shownProducts}
        onEdit={handleEdit}
        onDelete={(product) => setPendingDelete(product)}
        onToggleStatus={handleToggleStatus}
      />

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
        totalItems={filteredProducts.length}
        showingCount={shownProducts.length}
      />

      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-gray-900">Delete product?</h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to remove{' '}
              <span className="font-bold text-gray-900">{pendingDelete.name}</span>?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer"
              >
                Delete product
              </button>
            </div>
          </div>
        </div>
      )}
    </SellerLayout>
  );
}
