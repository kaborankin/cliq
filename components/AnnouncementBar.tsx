// components/AnnouncementBar.tsx
import React from 'react';
import { FaBullhorn } from 'react-icons/fa';

const ANNOUNCEMENT_HEIGHT = 36; // px, adjust if needed
const TRUSTPILOT_HEIGHT = 52; // px, must match Trustpilot widget

const AnnouncementBar: React.FC = () => {
  return (
    <div
      className="w-full bg-gray-100 text-center py-2 border-b border-indigo-200"
      style={{
      position: "fixed",
      top: `${TRUSTPILOT_HEIGHT}px`,
      left: 0,
      zIndex: 1045, // Between Trustpilot and Navbar
      minHeight: `${ANNOUNCEMENT_HEIGHT}px`,
      height: `${ANNOUNCEMENT_HEIGHT}px`,
      width: "100%",
      }}
    >
      <div className="whitespace-nowrap inline-block animate-scroll">
      <span className="inline-block px-4 text-black"><FaBullhorn className="inline-block mr-2" /> Excluxive offers at the best affordable prices!</span>
      <span className="inline-block px-4 text-black"><FaBullhorn className="inline-block mr-2" /> Relive an amazing era of gaming</span>
      <span className="inline-block px-4 text-black"><FaBullhorn className="inline-block mr-2" /> Free shipping on all orders</span>
      </div>
    </div>
  );
};

export default AnnouncementBar;