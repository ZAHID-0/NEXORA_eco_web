import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Header from '../../components/manal/common/Header';
import AccountSidebar from '../../components/manal/common/AccountSidebar';
import Footer from '../Footer';
import { useAuth } from '../../contexts/manal/AuthContext';

export const AccountLayout: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If not logged in, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-gray-800">
      <Header showTabs={false} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
          <AccountSidebar />
          <div className="flex-1 w-full min-w-0">
            <Outlet />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AccountLayout;
