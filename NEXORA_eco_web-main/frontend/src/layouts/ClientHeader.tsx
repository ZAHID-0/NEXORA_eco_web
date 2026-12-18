import React from 'react';
import AnnouncementBar from '../components/manal/common/AnnouncementBar';
import Header from '../components/manal/common/Header';

export const ClientHeader: React.FC = () => {
  return (
    <>
      <AnnouncementBar />
      <Header showTabs={true} />
    </>
  );
};

export default ClientHeader;
