import { useContext } from 'react';
import { MarketplaceContext } from './marketplaceContext';

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return context;
}
