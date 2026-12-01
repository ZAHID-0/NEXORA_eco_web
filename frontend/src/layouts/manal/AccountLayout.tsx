import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../../components/manal/common/Header';
import AccountSidebar from '../../components/manal/common/AccountSidebar';
import Footer from '../Footer';

export const AccountLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-gray-800">
      <Header showTabs={false} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
          <AccountSidebar activePage="profile" activeOrdersCount={0} />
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
