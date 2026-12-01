import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  ExternalLink,
  LayoutDashboard,
  Menu,
  Package,
  PlusCircle,
  Store as StoreIcon,
  Users,
  X,
} from 'lucide-react';
import logoMark from '../../../assets/logo/logo-mark.svg';
import avatarPlaceholder from '../../../assets/placeholders/avatar.svg';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import { getSellerStore } from '../../../services/oussama/storeService';

type Props = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
};

const NAV_LINKS = [
  { label: 'Dashboard', to: '/seller', icon: LayoutDashboard },
  { label: 'Products', to: '/seller/products', icon: Package },
  { label: 'Add product', to: '/seller/products/new', icon: PlusCircle },
  { label: 'Store settings', to: '/seller/store', icon: StoreIcon },
  { label: 'Statistics', to: '/seller/statistics', icon: BarChart3 },
  { label: 'Customers', to: '/seller/customers', icon: Users },
];

export default function SellerLayout({ title, subtitle, actions, children }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const store = getSellerStore();

  const renderSidebarLinks = () => (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-6">
        <div className="bg-background rounded-xl border border-gray-200 p-3 flex items-center gap-3">
          <img
            src={store.logo}
            alt={store.name}
            className="w-10 h-10 rounded-lg object-cover border border-gray-200 bg-white shrink-0"
            onError={(e) => {
              e.currentTarget.src = storeLogoPlaceholder;
            }}
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">{store.name}</p>
            <p className="text-xs font-semibold text-gray-500 truncate">
              {store.category} · {store.city}
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          <p className="px-3 text-[0.65rem] font-bold uppercase tracking-wider text-gray-400 mb-2">
            Seller Space
          </p>
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                  active
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-gray-200 space-y-2">
        <Link
          to={`/stores/${store.id}`}
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
        >
          <span>View store page</span>
          <ExternalLink size={14} />
        </Link>
        <Link
          to="/"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-primary hover:bg-primary-light/40"
        >
          <span>Back to marketplace</span>
          <ExternalLink size={14} />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-gray-700">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-16 px-4 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 cursor-pointer"
          >
            <Menu size={20} />
          </button>

          <Link to="/" className="flex items-center gap-2">
            <img src={logoMark} alt="Nexora" className="w-8 h-8" />
            <span className="font-bold text-lg text-gray-900">NEXORA</span>
          </Link>
          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-light text-primary">
            Seller Space
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/seller/products/new"
            className="hidden sm:inline-flex items-center gap-1.5 bg-primary hover:bg-primary-dark text-white text-xs font-bold px-3.5 py-2 rounded-lg"
          >
            <PlusCircle size={15} />
            Add product
          </Link>

          <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
            <img
              src={avatarPlaceholder}
              alt="Seller"
              className="w-8 h-8 rounded-full border border-gray-200 object-cover"
            />
            <div className="hidden md:block leading-tight">
              <p className="text-xs font-bold text-gray-900">Demo Seller</p>
              <p className="text-[0.65rem] text-gray-500">seller@nexora.test</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-gray-200 p-5">
          {renderSidebarLinks()}
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
            <div className="relative w-72 bg-white h-full p-5 shadow-xl z-10 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-base text-gray-900">Seller Menu</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1">{renderSidebarLinks()}</div>
            </div>
          </div>
        )}

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{title}</h1>
              {subtitle && <p className="text-sm text-gray-500 font-medium mt-1">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
