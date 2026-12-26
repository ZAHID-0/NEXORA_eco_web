import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthUser } from '../../../services/zahid/useAuthUser';

interface RoleRouteProps {
  allowed: 'shopper' | 'seller';
  children: ReactNode;
}

export function RoleRoute({ allowed, children }: RoleRouteProps) {
  const { user, loading } = useAuthUser();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-gray-500">
        Loading...
      </div>
    );
  }

  // Seller interface is strictly for signed-in sellers.
  if (allowed === 'seller') {
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== 'seller') return <Navigate to="/" replace />;
    return <>{children}</>;
  }

  // Shopper interface is for guests and shoppers; sellers stay in the seller interface.
  if (user?.role === 'seller') {
    return <Navigate to="/seller" replace />;
  }

  return <>{children}</>;
}
