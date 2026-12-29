import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDemoData } from '../../../contexts/data/DemoDataContext';
import { fetchBackendCategories, type BackendCategory } from '../../../services/manal/categoryService';
import { notifyRequestError } from '../../../services/zahid/notifications';
import { useAuthUser } from '../../../services/zahid/useAuthUser';

function NavTabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const { products } = useDemoData();
  const { isDemo } = useAuthUser();
  const [backendCategories, setBackendCategories] = useState<BackendCategory[]>([]);

  useEffect(() => {
    if (isDemo) return undefined;

    let active = true;
    fetchBackendCategories()
      .then((items) => {
        if (active) {
          setBackendCategories(items.filter((category) => (
            category.category_type === 'product' || category.category_type === 'both'
          )));
        }
      })
      .catch((error: unknown) => {
        if (active) notifyRequestError(error, 'Product categories could not be loaded.');
      });

    return () => { active = false; };
  }, [isDemo]);

  const categories = isDemo
    ? Array.from(new Set(products.map((product) => product.category).filter(Boolean)))
    : backendCategories.map((category) => category.name);

  const tabs = [
    { label: 'Discover', path: '/' },
    { label: 'Shop all', path: '/shop' },
    { label: 'Stores', path: '/stores' },
    ...categories.map((category) => ({
      label: category,
      path: `/shop?category=${encodeURIComponent(category)}`,
    })),
  ];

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
