import { useEffect } from 'react';
import type { ReactNode } from 'react';
import {
  BarChart3,
  CheckCircle2,
  LayoutDashboard,
  Package,
  PlusCircle,
  RotateCcw,
  Settings,
  Store,
  Users,
} from 'lucide-react';
import { useInRouterContext, useNavigate } from 'react-router-dom';
import logoMark from '../../assets/logo/logo-mark.svg';
import avatarPlaceholder from '../../assets/placeholders/avatar.svg';
import storeLogoPlaceholder from '../../assets/placeholders/store-logo.svg';
import Footer from '../../layouts/Footer';
import { useSeller } from '../../contexts/oussama/sellerStore';
import type { SellerPage } from '../../contexts/oussama/sellerStore';
import './seller.css';

type NavItem = {
  id: SellerPage;
  label: string;
  icon: ReactNode;
};

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
  { id: 'products', label: 'Products', icon: <Package size={16} /> },
  { id: 'add-product', label: 'Add Product', icon: <PlusCircle size={16} /> },
  { id: 'statistics', label: 'Statistics', icon: <BarChart3 size={16} /> },
  { id: 'customers', label: 'Customers', icon: <Users size={16} /> },
  { id: 'settings', label: 'Store Settings', icon: <Settings size={16} /> },
];

function RouterBridge() {
  const navigate = useNavigate();
  const { registerRouterNavigate } = useSeller();

  useEffect(() => {
    registerRouterNavigate((path: string) => navigate(path));
    return () => registerRouterNavigate(null);
  }, [navigate, registerRouterNavigate]);

  return null;
}

function ViewStoreButton() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate('/store')}
      className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:border-primary hover:text-primary cursor-pointer"
    >
      <Store size={14} />
      <span>View Storefront</span>
    </button>
  );
}

type SellerLayoutProps = {
  currentPage: SellerPage;
  children: ReactNode;
};

function SellerLayout({ currentPage, children }: SellerLayoutProps) {
  const inRouter = useInRouterContext();
  const {
    store,
    goToPage,
    setEditingProduct,
    toastMessage,
    resetDemoData,
  } = useSeller();

  const handleSelectPage = (page: SellerPage) => {
    if (page === 'add-product') {
      setEditingProduct(null);
    }
    goToPage(page);
  };

  return (
    <div className="seller-shell">
      {inRouter && <RouterBridge />}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => handleSelectPage('dashboard')}
                className="flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <img src={logoMark} alt="Nexora" className="w-8 h-8" />
                <span className="font-bold text-lg text-gray-900 tracking-tight">
                  NEXORA
                </span>
              </button>

              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-light text-primary">
                Seller Hub
              </span>

              <div className="hidden md:flex items-center gap-2 pl-3 ml-1 border-l border-gray-200 min-w-0">
                <img
                  src={store.logo}
                  alt={store.name}
                  className="w-7 h-7 rounded-lg object-cover border border-gray-200 shrink-0"
                  onError={(e) => {
                    e.currentTarget.src = storeLogoPlaceholder;
                  }}
                />
                <div className="truncate text-left">
                  <p className="text-xs font-bold text-gray-900 truncate">
                    {store.name}
                  </p>
                  <p className="text-[0.7rem] text-gray-500 truncate">
                    {store.category} · {store.city}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {inRouter && <ViewStoreButton />}

              <button
                type="button"
                onClick={resetDemoData}
                title="Restore sample store data"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:border-gray-300 hover:text-gray-900 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Reset Demo</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPage('add-product')}
                className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-dark text-white text-xs font-bold px-3.5 py-2 rounded-lg cursor-pointer"
              >
                <PlusCircle size={14} />
                <span>Add Product</span>
              </button>

              <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 shrink-0">
                <img
                  src={avatarPlaceholder}
                  alt="Seller profile"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-2 sm:gap-5 border-t border-gray-100 overflow-x-auto seller-nav-scroll">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {toastMessage && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 pt-4">
          <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 size={16} className="text-green-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-6 flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
}

export default SellerLayout;
