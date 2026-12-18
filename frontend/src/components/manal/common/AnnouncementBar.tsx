// Import Tag icon from lucide-react
import { Tag } from 'lucide-react';

// Top navy announcement banner shown above the header
function AnnouncementBar() {
  return (
    <div className="flex items-center justify-center gap-2 bg-[#0F2A5E] px-4 py-2 text-[11px] font-normal tracking-wide text-blue-100 sm:text-xs">
      {/* Small tag icon */}
      <Tag size={13} className="shrink-0 text-blue-300" />
      {/* Banner text */}
      <span>Find your next favorite from independent shops</span>
    </div>
  );
}

export default AnnouncementBar;
