
import './App.css'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'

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

const pages = [
  { name: 'Home', component: Home },       // 0
  { name: 'Product', component: Product }, // 1
  { name: 'Shop', component: Shop },       // 2
  { name: 'Stores', component: Stores },   // 3
  { name: 'Store', component: Store },     // 4
  { name: 'Account', component: Account }, // 5
  { name: 'Orders', component: Orders },   // 6
  { name: 'Bag', component: Bag },         // 7
  { name: 'Login', component: Login },     // 8
  { name: 'Sign up', component: SignUp },  // 9
  { name: 'Seller Dashboard', component: Dashboard }, // 10
  { name: 'Seller Products', component: Products }, // 11
  { name: 'Add Seller Product', component: AddProduct }, // 12
  { name: 'Seller Statistics', component: Statistics }, // 13
  { name: 'Seller Customers', component: Custumers }, // 14
  { name: 'Seller Settings', component: StoreSetings }, // 15
  { name: 'Seller Portal', component: SellerPortal }, // 16
] as const

// Set an index to test one page; keep null to use the routed application.
const pageIndexToTest: number | null = null

function RoutedPages() {
  const location = useLocation()

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/stores" element={<Stores />} />
      <Route path="/store" element={<Store key="/store" />} />
      <Route path="/store/:storeId" element={<Store key={location.pathname} />} />
      <Route path="/product" element={<Product key="/product" />} />
      <Route path="/product/:productId" element={<Product key={location.pathname} />} />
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
  )
}

function App() {
  const PageToTest = pageIndexToTest === null ? null : pages[pageIndexToTest].component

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
        </BrowserRouter>
      </DemoDataProvider>
    </ThemeProvider>
  )
}

export default App
