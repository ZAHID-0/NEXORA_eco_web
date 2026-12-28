import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthUser } from '../../../services/zahid/useAuthUser';

interface RoleRouteProps {
  allowed: 'shopper' | 'seller';
  children: ReactNode;
  requireAuth?: boolean;
}

export function RoleRoute({ allowed, children, requireAuth = false }: RoleRouteProps) {
  const { user, loading } = useAuthUser();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-gray-500">
        Loading...
      </div>
    );
  }

  if (!user) {
    return requireAuth ? <Navigate to="/login" replace /> : <>{children}</>;
  }

  if (allowed === 'seller') {
    if (user.role !== 'seller') return <Navigate to="/" replace />;
    return <>{children}</>;
  }

  if (user.role === 'seller') {
    return <Navigate to="/seller" replace />;
  }

  return <>{children}</>;
}
