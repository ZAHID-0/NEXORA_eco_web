import './App.css'
import { BrowserRouter } from 'react-router-dom'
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
] as const

const pageIndexToTest = 9

function App() {
  const PageToTest = pages[pageIndexToTest].component

  return (
    <BrowserRouter>
      <MarketplaceProvider>
        <PageToTest />
      </MarketplaceProvider>
    </BrowserRouter>
  )
}

export default App
