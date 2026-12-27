import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  ImageSearchContext,
  type ActiveImageSearchResult,
} from './imageSearchContext';

const STORAGE_KEY = 'nexora_ai_image_search_result';

function loadStoredResult(): ActiveImageSearchResult | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveImageSearchResult;
    return parsed?.aiAnalysis ? parsed : null;
  } catch {
    return null;
  }
}

export function ImageSearchProvider({ children }: { children: ReactNode }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [result, setResultState] = useState<ActiveImageSearchResult | null>(() => loadStoredResult());

  useEffect(() => {
    try {
      if (result) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result));
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors (e.g. very large data URL preview)
    }
  }, [result]);

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);
  const setResult = useCallback((next: ActiveImageSearchResult | null) => setResultState(next), []);
  const clearResult = useCallback(() => setResultState(null), []);

  return (
    <ImageSearchContext.Provider
      value={{ isModalOpen, openModal, closeModal, result, setResult, clearResult }}
    >
      {children}
    </ImageSearchContext.Provider>
  );
}
