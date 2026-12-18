// Import useLocation to highlight the active tab and useNavigate to change routes
import { useLocation, useNavigate } from 'react-router-dom';
// Import DemoDataContext to get product categories dynamically
import { useDemoData } from '../../../contexts/data/DemoDataContext';

// Horizontal navigation tabs bar below the header
function NavTabs() {
  // Read the current URL path and query string
  const location = useLocation();
  // Hook used to navigate when a tab is clicked
  const navigate = useNavigate();
  // Read products from DemoDataContext to extract category names
  const { products } = useDemoData();

  // Take up to 4 unique product categories
  const categories = Array.from(new Set(products.map((product) => product.category))).slice(0, 4);

  // Build the list of tabs: main links + category shortcuts
  const tabs = [
    { label: 'Discover', path: '/' },
    { label: 'Shop all', path: '/shop' },
    { label: 'Stores', path: '/stores' },
    ...categories.map((category) => ({
      label: category,
      path: `/shop?category=${encodeURIComponent(category)}`,
    })),
  ];

  // Check if a tab matches the current URL
  function isActive(path: string) {
    if (path === '/') return location.pathname === '/';
    if (path.includes('?')) {
      const [base, query] = path.split('?');
      const params = new URLSearchParams(query);
      return (
        location.pathname === base &&
        new URLSearchParams(location.search).get('category') === params.get('category')
      );
    }
    return location.pathname === path && !new URLSearchParams(location.search).get('category');
  }

  return (
    <div className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <nav className="no-scrollbar flex items-center gap-8 overflow-x-auto py-2.5 text-xs sm:text-sm">
          {/* Render each navigation tab button */}
          {tabs.map((tab) => {
            const active = isActive(tab.path);
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => navigate(tab.path)}
                className={`cursor-pointer whitespace-nowrap py-1 font-medium transition-colors ${
                  active
                    ? 'border-b-2 border-primary font-semibold text-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default NavTabs;
