import Header from './Header';
import { useMarketplace } from '../../../contexts/zahid/useMarketplace';
import type { PreviewHeaderProps } from '../../../types/manal';

function PreviewHeader({ user, cartCount }: PreviewHeaderProps) {
  const { cartItems } = useMarketplace();
  const currentCartCount = cartCount ?? cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return <Header user={user} cartCount={currentCartCount} />
}

export default PreviewHeader
