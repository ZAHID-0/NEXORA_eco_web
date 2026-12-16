import React from 'react';
import { Tag } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  return (
    <div className="bg-[#0F2A5E] text-blue-100 text-[11px] sm:text-xs py-2 px-4 flex items-center justify-center gap-2 tracking-wide font-normal">
      <Tag size={13} className="text-blue-300 shrink-0" />
      <span>Find your next favorite from independent shops</span>
    </div>
  );
};

export default AnnouncementBar;
