// components/AnnouncementBar.tsx
import React from 'react';
import { FaBullhorn } from 'react-icons/fa'; // Import a less colorful icon

const AnnouncementBar: React.FC = () => {
  return (
    <div className="bg-primary text-white p-4 overflow-hidden fixed top-0 left-0 w-full z-30">
      <div className="whitespace-nowrap inline-block animate-scroll">
        <span className="inline-block px-4"><FaBullhorn className="inline-block mr-2" /> Amazing offers at the best affordable prices!</span>
        <span className="inline-block px-4"><FaBullhorn className="inline-block mr-2" /> We support mental health</span>
        <span className="inline-block px-4"><FaBullhorn className="inline-block mr-2" /> Free shipping on orders over £50!</span>
      </div>
    </div>
  );
};

export default AnnouncementBar;