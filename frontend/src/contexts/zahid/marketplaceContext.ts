import { createContext } from 'react';
import type { MarketplaceContextValue } from '../../types/zahid';

export const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);
