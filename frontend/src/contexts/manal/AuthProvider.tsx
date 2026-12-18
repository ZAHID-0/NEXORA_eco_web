import type { ReactNode } from 'react';

// Minimal passthrough wrapper kept so App.tsx stays unchanged.
// Authentication and CRUD operations are handled by the backend, not the frontend.
export function AuthProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
