import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Moon, Sun, ChevronDown, Package, User as UserIcon, LogOut, Store as StoreIcon } from 'lucide-react';
import type { HeaderProps } from '../../../types/manal';
import NavTabs from './NavTabs';

export const Header: React.FC<HeaderProps> = ({
  showTabs = true,
  user = null,
  cartCount = 0,
  onLogout,
}) => {
  const isAuthenticated = Boolean(user);
  const location = useLocation();
  const [searchDraft, setSearchDraft] = useState({
    value: new URLSearchParams(location.search).get('q') ?? '',
    locationSearch: location.search,
  });
  const searchQuery = searchDraft.locationSearch === location.search
    ? searchDraft.value
    : new URLSearchParams(location.search).get('q') ?? '';
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'AM';
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex h-16 sm:h-18 items-center justify-between gap-4 md:gap-8">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-8 h-8 rounded-lg bg-primary text-white font-black text-base flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
              N
            </div>
            <span className="font-bold text-gray-900 tracking-wider text-base">
              N E X O R A
            </span>
          </Link>

          {/* Search bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-xl hidden md:flex items-center"
          >
            <div className="relative w-full">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchDraft({
                  value: event.target.value,
                  locationSearch: location.search,
                })}
                placeholder="Search products, stores and more"
                className="w-full bg-gray-50/90 hover:bg-gray-50 focus:bg-white text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 pl-10 pr-14 py-2.5 rounded-xl border border-gray-200/90 focus:border-primary focus:ring-2 focus:ring-primary/10 transition outline-none"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-white border border-gray-200 rounded px-1.5 py-0.5 text-[10px] text-gray-400 font-mono shadow-xs pointer-events-none">
                <span>⌘</span>
                <span>K</span>
              </div>
            </div>
          </form>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              title="Toggle theme"
              className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition"
            >
              {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Shopping Bag */}
            <Link
              to="/bag"
              className="flex items-center gap-1.5 text-gray-700 hover:text-primary transition py-1.5 px-2 rounded-lg hover:bg-gray-50 relative group"
            >
              <div className="relative">
                <ShoppingBag size={18} className="text-gray-700 group-hover:text-primary transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold hidden sm:inline text-gray-800 group-hover:text-primary">
                Bag
              </span>
            </Link>

            {/* User Profile / Auth links */}
            {isAuthenticated && user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-primary font-bold text-xs flex items-center justify-center ring-1 ring-primary/20">
                    {getInitials(user.name)}
                  </div>
                  <span className="text-xs font-semibold text-gray-800 hidden lg:inline max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown size={14} className="text-gray-500 hidden sm:inline" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs font-bold text-gray-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-semibold text-primary uppercase bg-blue-50 px-2 py-0.5 rounded-full">
                        {user.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/account/orders"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
                      >
                        <Package size={14} className="text-gray-400" />
                        My orders
                      </Link>
                      <Link
                        to="/account"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
                      >
                        <UserIcon size={14} className="text-gray-400" />
                        Personal details
                      </Link>

                      {user.role === 'seller' && (
                        <Link
                          to="/seller"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-primary transition"
                        >
                          <StoreIcon size={14} className="text-gray-400" />
                          Seller dashboard
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-gray-100 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onLogout?.();
                          setIsUserMenuOpen(false);
                          navigate('/login');
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                      >
                        <LogOut size={14} />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-xs font-semibold text-gray-700 hover:text-primary px-3 py-1.5 transition"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="text-xs font-semibold bg-primary hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-xl transition shadow-xs"
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Categories Bar */}
      {showTabs && <NavTabs />}
    </header>
  );
};

export default Header;
