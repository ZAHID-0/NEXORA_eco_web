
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
import Dashboard from './pages/seller/oussama/Dashboard'
import Products from './pages/seller/oussama/Products'
import AddProduct from './pages/seller/oussama/AddProduct'
import Statistics from './pages/seller/oussama/Statistics'
import Custumers from './pages/seller/oussama/Custumers'
import StoreSetings from './pages/seller/oussama/StoreSetings'
import SellerPortal from './components/oussama/SellerPortal'
import { RoleRoute } from './components/zahid/common/RoleRoute'
import { DemoDataProvider } from './contexts/data/DemoDataProvider'
import { ThemeProvider } from './contexts/theme/ThemeProvider'
import NotificationCenter from './components/zahid/common/NotificationCenter'

function App() {
  return (
    <ThemeProvider>
      <DemoDataProvider>
        <BrowserRouter>
          <MarketplaceProvider>
            <SellerProvider>
              <div className="min-h-screen relative flex flex-col overflow-hidden bg-background text-gray-500">
                <NotificationCenter />
                <Routes>
                  {/* Public auth routes */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<SignUp />} />

                  {/* Shopper interface (guests + shoppers only) */}
                  <Route path="/" element={<RoleRoute allowed="shopper"><Home /></RoleRoute>} />
                  <Route path="/shop" element={<RoleRoute allowed="shopper"><Shop /></RoleRoute>} />
                  <Route path="/stores" element={<RoleRoute allowed="shopper"><Stores /></RoleRoute>} />
                  <Route path="/store" element={<RoleRoute allowed="shopper"><Store /></RoleRoute>} />
                  <Route path="/store/:storeId" element={<RoleRoute allowed="shopper"><Store /></RoleRoute>} />
                  <Route path="/product" element={<RoleRoute allowed="shopper"><Product /></RoleRoute>} />
                  <Route path="/product/:productId" element={<RoleRoute allowed="shopper"><Product /></RoleRoute>} />
                  <Route path="/account" element={<RoleRoute allowed="shopper" requireAuth><Account /></RoleRoute>} />
                  <Route path="/orders" element={<RoleRoute allowed="shopper" requireAuth><Orders /></RoleRoute>} />
                  <Route path="/account/orders" element={<RoleRoute allowed="shopper" requireAuth><Orders /></RoleRoute>} />
                  <Route path="/bag" element={<RoleRoute allowed="shopper" requireAuth><Bag /></RoleRoute>} />

                  {/* Seller interface (sellers only) */}
                  <Route path="/seller" element={<RoleRoute allowed="seller"><Dashboard /></RoleRoute>} />
                  <Route path="/seller/products" element={<RoleRoute allowed="seller"><Products /></RoleRoute>} />
                  <Route path="/seller/add-product" element={<RoleRoute allowed="seller"><AddProduct /></RoleRoute>} />
                  <Route path="/seller/statistics" element={<RoleRoute allowed="seller"><Statistics /></RoleRoute>} />
                  <Route path="/seller/customers" element={<RoleRoute allowed="seller"><Custumers /></RoleRoute>} />
                  <Route path="/seller/settings" element={<RoleRoute allowed="seller"><StoreSetings /></RoleRoute>} />
                  <Route path="/seller/portal" element={<RoleRoute allowed="seller"><SellerPortal /></RoleRoute>} />

                  <Route path="*" element={<RoleRoute allowed="shopper"><Home /></RoleRoute>} />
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
