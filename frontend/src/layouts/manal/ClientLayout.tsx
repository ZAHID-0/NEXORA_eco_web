import React from 'react';
import { Outlet } from 'react-router-dom';
import AnnouncementBar from '../../components/manal/common/AnnouncementBar';
import Header from '../../components/manal/common/Header';
import Footer from '../Footer';

export const ClientLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-gray-800">
      <AnnouncementBar />
      <Header showTabs={true} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default ClientLayout;
