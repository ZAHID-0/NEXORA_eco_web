import { SellerProvider } from '../../contexts/oussama/SellerContext';
import { useSeller } from '../../contexts/oussama/sellerStore';
import AddProduct from '../../pages/seller/oussama/AddProduct';
import Custumers from '../../pages/seller/oussama/Custumers';
import Dashboard from '../../pages/seller/oussama/Dashboard';
import Products from '../../pages/seller/oussama/Products';
import Statistics from '../../pages/seller/oussama/Statistics';
import StoreSetings from '../../pages/seller/oussama/StoreSetings';

function SellerPortalView() {
  const { activePage } = useSeller();

  if (activePage === 'products') return <Products />;
  if (activePage === 'add-product') return <AddProduct />;
  if (activePage === 'statistics') return <Statistics />;
  if (activePage === 'customers') return <Custumers />;
  if (activePage === 'settings') return <StoreSetings />;
  return <Dashboard />;
}

function SellerPortal() {
  return (
    <SellerProvider>
      <SellerPortalView />
    </SellerProvider>
  );
}

export default SellerPortal;
