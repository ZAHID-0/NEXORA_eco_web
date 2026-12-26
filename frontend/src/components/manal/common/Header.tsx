// Import useEffect, useRef, useState, and FormEvent from React
import { useEffect, useRef, useState, type FormEvent } from 'react';
// Import Link, useLocation, and useNavigate for page navigation
import { Link, useLocation, useNavigate } from 'react-router-dom';
// Import icons for dropdown, logout, orders, search, bag, store, camera, and user
import {
  Camera,
  ChevronDown,
  LogOut,
  Package,
  Search,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
// Import useAuthUser to display the real signed-in user from the backend
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import { logoutUser } from '../../../services/zahid/authService';
// Import useMarketplace to show the live shopping bag item count
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
// Import useImageSearch to open the AI visual search dialog
import { useImageSearch } from '../../../contexts/manal/imageSearchContext';
// Import light/dark theme toggle button
import ThemeToggle from '../../common/ThemeToggle';
// Import the category tabs bar shown below the header
import NavTabs from './NavTabs';
import ImageSearchModal from './ImageSearchModal';

// Props accepted by Header
interface HeaderProps {
  showTabs?: boolean; // Set false on pages like Account or Orders to hide category tabs
}

// Build up to 2 uppercase initials from the user's name
function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'U';
}

// Main navigation header shared across marketplace and account pages
function Header({ showTabs = true }: HeaderProps) {
  // Read the real signed-in user (null when signed out)
  const { user, isDemo } = useAuthUser();
  // Read cart items from MarketplaceContext
  const { cartItems } = useMarketplace();
  // Open handler for the AI visual search modal
  const { openModal } = useImageSearch();
  // Hook used to redirect on search and read URL query params
  const location = useLocation();
  const navigate = useNavigate();
  // Ref for the user dropdown menu so outside clicks can close it
  const dropdownRef = useRef<HTMLDivElement>(null);

  // State for the search bar text, synced with the current URL's ?q= parameter
  const urlQuery = new URLSearchParams(location.search).get('q') ?? '';
  const [searchDraft, setSearchDraft] = useState({
    value: urlQuery,
    locationSearch: location.search,
  });
  const searchQuery =
    searchDraft.locationSearch === location.search ? searchDraft.value : urlQuery;
  // State controlling whether the user profile dropdown menu is open
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the user dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  // Sign out via Laravel and redirect to login
  async function handleSignOut() {
    setMenuOpen(false);
    await logoutUser();
    navigate('/login');
  }

  // Sum up all item quantities in the shopping bag
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  // Navigate to the Shop page with the entered search query
  function handleSearch(event: FormEvent) {
    event.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        {/* Brand logo link to home page */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-base font-black text-white">
            N
          </div>
          <span className="text-base font-bold tracking-wider text-gray-900">N E X O R A</span>
        </Link>

        {/* Search form (hidden on small mobile screens) */}
        <form onSubmit={handleSearch} className="hidden max-w-xl flex-1 md:block">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              aria-label="Search products"
              value={searchQuery}
              onChange={(event) =>
                setSearchDraft({
                  value: event.target.value,
                  locationSearch: location.search,
                })
              }
              placeholder="Search products, stores and more"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-12 text-sm text-gray-900 outline-none focus:border-primary focus:bg-white"
            />
            <button
              type="button"
              onClick={openModal}
              aria-label="Search products by image with AI"
              title="Search by image with AI"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-gray-500 hover:bg-primary-light hover:text-primary"
            >
              <Camera size={16} />
            </button>
          </div>
        </form>

        {/* Right-side actions: Theme toggle, Bag link, and User menu or Auth links */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <ThemeToggle />

          {/* Shopping bag link with live count badge */}
          <Link
            to="/bag"
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-gray-700 hover:bg-gray-50 hover:text-primary"
          >
            <div className="relative">
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="hidden text-xs font-semibold sm:inline">Bag</span>
          </Link>

          {/* Show user dropdown when signed in, or Sign in / Create account links when signed out */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              {/* Button that toggles the user menu dropdown */}
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex cursor-pointer items-center gap-2 rounded-full p-1 hover:bg-gray-100"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-primary">
                  {getInitials(user.name)}
                </div>
                <span className="hidden max-w-[120px] truncate text-xs font-semibold text-gray-800 lg:inline">
                  {user.name}
                </span>
                <ChevronDown size={14} className="hidden text-gray-500 sm:inline" />
              </button>

              {/* Dropdown menu */}
              {menuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-gray-100 bg-white py-2 shadow-xl">
                  {/* User name, email, and role */}
                  <div className="border-b border-gray-100 px-4 py-2">
                    <p className="truncate text-xs font-bold text-gray-900">{user.name}</p>
                    <p className="truncate text-[11px] text-gray-500">{user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-primary">
                      {user.role ?? 'shopper'}{isDemo ? ' · Demo' : ''}
                    </span>
                  </div>

                  {/* Navigation links */}
                  <div className="py-1">
                    <Link
                      to="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-primary"
                    >
                      <Package size={14} className="text-gray-400" />
                      My orders
                    </Link>
                    <Link
                      to="/account"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-primary"
                    >
                      <UserIcon size={14} className="text-gray-400" />
                      Personal details
                    </Link>
                  </div>

                  {/* Sign out button */}
                  <div className="border-t border-gray-100 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="flex w-full cursor-pointer items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut size={14} />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Links shown when signed out */
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3 py-1.5 text-xs font-semibold text-gray-700 hover:text-primary">
                Sign in
              </Link>
              <Link
                to="/signup"
                className="rounded-xl bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Category tabs bar (shown when showTabs is true) */}
      {showTabs && <NavTabs />}

      {/* AI visual search dialog */}
      <ImageSearchModal />
    </header>
  );
}

export default Header;
