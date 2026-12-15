import Header from '../components/manal/common/Header'
import { useMarketplace } from '../contexts/zahid/useMarketplace'

function ClientHeader() {
  const { cartItems } = useMarketplace()
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  return <Header cartCount={cartCount} />
}

export default ClientHeader
