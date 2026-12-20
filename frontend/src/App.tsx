
import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import Home from './pages/client/zahid/Home'
import Product from './pages/client/zahid/Product'
import Shop from './pages/client/zahid/Shop'
import Stores from './pages/client/zahid/Stores'

import Store from './pages/client/zahid/Store'
import Account from './pages/client/manal/Account'
import Orders from './pages/client/manal/Orders'
import Bag from './pages/client/manal/Bag'
import Login from './pages/auth/manal/Login'
import SignUp from './pages/auth/manal/SignUp'
import { MarketplaceProvider } from './contexts/zahid/MarketplaceProvider'
import { SellerProvider } from './contexts/oussama/SellerContext'
import { AuthProvider } from './contexts/manal/AuthProvider'
import Dashboard from './pages/seller/oussama/Dashboard'
import Products from './pages/seller/oussama/Products'
import AddProduct from './pages/seller/oussama/AddProduct'
import Statistics from './pages/seller/oussama/Statistics'
import Custumers from './pages/seller/oussama/Custumers'
import StoreSetings from './pages/seller/oussama/StoreSetings'
import SellerPortal from './components/oussama/SellerPortal'
import { DemoDataProvider } from './contexts/data/DemoDataProvider'
import { ThemeProvider } from './contexts/theme/ThemeProvider'

function App() {
  return (
    <ThemeProvider>
      <DemoDataProvider>
        <BrowserRouter>
          <AuthProvider>
            <MarketplaceProvider>
              <SellerProvider>
                <div className="min-h-screen relative flex flex-col overflow-hidden bg-background text-gray-500">
                  {PageToTest ? (
                    <PageToTest />
                  ) : <RoutedPages />}
                </div>
              </SellerProvider>
            </MarketplaceProvider>
          </AuthProvider>
          <MarketplaceProvider>
            <SellerProvider>
              <div className="min-h-screen relative flex flex-col overflow-hidden bg-background text-gray-500">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/shop" element={<Shop />} />
                  <Route path="/stores" element={<Stores />} />
                  <Route path="/store" element={<Store />} />
                  <Route path="/store/:storeId" element={<Store />} />
                  <Route path="/product" element={<Product />} />
                  <Route path="/product/:productId" element={<Product />} />
                  <Route path="/account" element={<Account />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/account/orders" element={<Orders />} />
                  <Route path="/bag" element={<Bag />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/seller" element={<Dashboard />} />
                  <Route path="/seller/products" element={<Products />} />
                  <Route path="/seller/add-product" element={<AddProduct />} />
                  <Route path="/seller/statistics" element={<Statistics />} />
                  <Route path="/seller/customers" element={<Custumers />} />
                  <Route path="/seller/settings" element={<StoreSetings />} />
                  <Route path="/seller/portal" element={<SellerPortal />} />
                  <Route path="*" element={<Home />} />
                </Routes>
              </div>
            </SellerProvider>
          </MarketplaceProvider>
        </BrowserRouter>
      </DemoDataProvider>
    </ThemeProvider>
  )
}

export default App
