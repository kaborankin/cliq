// components/SearchIcon.tsx
import React from 'react';
import { FaSearch } from 'react-icons/fa'; // Import the FaSearch icon

// Define the props interface for the SearchIcon component
interface SearchIconProps {
  className?: string; // className as an optional prop
}

// Define the SearchIcon component that accepts className
const SearchIcon: React.FC<SearchIconProps> = ({ className }) => {
  return (
    <div className={`cursor-pointer ${className}`}>
      <FaSearch className="text-black" />
    </div>
  );
};

export default SearchIcon;
