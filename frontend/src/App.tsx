import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import Home from './pages/client/zahid/Home'
import Product from './pages/client/zahid/Product'
import Shop from './pages/client/zahid/Shop'
import Store from './pages/client/zahid/Store'
import Stores from './pages/client/zahid/Stores'
import { SellerProvider } from './contexts/oussama/SellerContext'
import AddProduct from './pages/seller/oussama/AddProduct'
import Custumers from './pages/seller/oussama/Custumers'
import Dashboard from './pages/seller/oussama/Dashboard'
import Products from './pages/seller/oussama/Products'
import Statistics from './pages/seller/oussama/Statistics'
import StoreSetings from './pages/seller/oussama/StoreSetings'

function App() {
  return (
    <BrowserRouter>
      <SellerProvider>
        <div className='min-h-screen relative flex flex-col overflow-hidden bg-background text-gray-500'>
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/shop' element={<Shop />} />
            <Route path='/stores' element={<Stores />} />
            <Route path='/store' element={<Store />} />
            <Route path='/product' element={<Product />} />

            <Route path='/seller' element={<Dashboard />} />
            <Route path='/seller/products' element={<Products />} />
            <Route path='/seller/add-product' element={<AddProduct />} />
            <Route path='/seller/statistics' element={<Statistics />} />
            <Route path='/seller/customers' element={<Custumers />} />
            <Route path='/seller/settings' element={<StoreSetings />} />

            <Route path='*' element={<Home />} />
          </Routes>
        </div>
      </SellerProvider>
    </BrowserRouter>
  )
}

export default App
