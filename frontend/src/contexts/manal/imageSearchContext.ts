import { createContext, useContext } from 'react';
import type { ImageSearchAiAnalysis, MatchedProduct } from '../../services/manal/imageSearch';

export interface ActiveImageSearchResult {
  previewUrl: string | null;
  aiAnalysis: ImageSearchAiAnalysis;
  products: MatchedProduct[];
  resultsCount: number;
  searchedAt: string;
}

export interface ImageSearchContextValue {
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  result: ActiveImageSearchResult | null;
  setResult: (next: ActiveImageSearchResult | null) => void;
  clearResult: () => void;
}

export const ImageSearchContext = createContext<ImageSearchContextValue | null>(null);

export function useImageSearch(): ImageSearchContextValue {
  const ctx = useContext(ImageSearchContext);
  if (!ctx) {
    throw new Error('useImageSearch must be used inside ImageSearchProvider');
  }
  return ctx;
}
