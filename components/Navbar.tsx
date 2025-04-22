"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaSearch, FaHeart, FaTimes } from 'react-icons/fa';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { signIn, signOut, useSession } from "next-auth/react";
import ShoppingBag from "@/components/ShoppingBag";
import { useCart } from "@/context/CartContext";

// Remove the font import
// import '@fontsource/sporty-tee-distressed'; // or '@fontsource/mansfield'

export const Navbar = () => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // New state for dropdown
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { data: session } = useSession();
  const { state } = useCart();
  const totalItems = state.items.reduce((total, item) => total + item.quantity, 0);
  const isDashboard = pathname?.startsWith('/dashboard') ?? false;

  const menuItems = [
    { href: "/", label: "Home" },
    { href: "/collections", label: "Shop" },
    { href: "/about", label: "About" },
    { href: "/faq", label: "FAQ" },
    { href: "/returns", label: "Returns" },
  ];

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Create a ref for the dropdown menu
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Improve click outside handler to properly identify the dropdown
  const handleClickOutside = useCallback((event: MouseEvent) => {
    // Check if click was outside both the dropdown toggle button AND the dropdown menu
    if (
      dropdownRef.current && 
      !dropdownRef.current.contains(event.target as Node) && 
      isDropdownOpen
    ) {
      setIsDropdownOpen(false);
    }
  }, [isDropdownOpen]);

  // Improve scroll handler to immediately close dropdown
  const handleScroll = useCallback(() => {
    if (isDropdownOpen) {
      setIsDropdownOpen(false);
    }
  }, [isDropdownOpen]);

  // Enhanced effect to add and remove event listeners
  useEffect(() => {
    // Add listeners when dropdown is open
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', handleScroll, { passive: true });
    }

    // Cleanup function
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isDropdownOpen, handleClickOutside, handleScroll]);

  const NAVBAR_HEIGHT = 44; // px
  const TRUSTPILOT_HEIGHT = 52; // px
  const ANNOUNCEMENT_HEIGHT = 36; // px
  const NAVBAR_TOP = TRUSTPILOT_HEIGHT + ANNOUNCEMENT_HEIGHT; // 88

  return (
    <nav
      className="bg-white dark:bg-gray-800 shadow-lg fixed left-0 w-full z-50"
      style={{
        top: `${NAVBAR_TOP}px`,
        minHeight: `${NAVBAR_HEIGHT}px`,
        boxShadow: "0 2px 8px 0 rgba(49,46,129,0.06)",
      }}
    >
      {/* White overlay for dropdowns and menus */}
      <div
        className="absolute left-0 w-full bg-white dark:bg-gray-800"
        style={{
          top: 0,
          height: "100%",
          minHeight: `${NAVBAR_HEIGHT + 48}px`, // 48px extra for dropdowns
          zIndex: 0,
        }}
        aria-hidden="true"
      />
      <div className="relative max-w-6xl mx-auto px-4 z-10">
        <div className="flex justify-between items-center py-4">
          {/* Left section: Dropdown + Logo */}
          <div className="flex items-center">
            {/* Dropdown Menu for desktop */}
            <div className="hidden md:block relative mr-5 dropdown" ref={dropdownRef}>
              <button
                onClick={toggleDropdown}
                className="text-gray-800 dark:text-white py-2 px-2 rounded focus:outline-none"
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
              >
                {/* Three Vertical Lines Icon */}
                <div className="flex flex-col space-y-1">
                  <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
                  <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
                  <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
                </div>
              </button>
              {isDropdownOpen && (
                <div 
                  className="absolute left-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg z-10"
                  role="menu" 
                  aria-orientation="vertical"
                >
                  {/* Always show menuItems in dropdown */}
                  {menuItems.map((item) => (
                    <Link key={item.href} href={item.href} legacyBehavior>
                      <a
                        className="block py-2 px-4 text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        {item.label}
                      </a>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {/* Logo beside dropdown - Improved design */}
            <Link href={isDashboard ? "/dashboard" : "/"} legacyBehavior>
              <a className="text-3xl ml-2 transition-transform hover:scale-105" 
                 style={{ 
                   display: 'flex',
                   alignItems: 'center',
                   letterSpacing: '-0.05em', // Reduced letter spacing for tighter look
                 }}>
                <span className="font-extrabold" 
                  style={{ 
                    background: 'linear-gradient(135deg, #312e81, #4338ca)',
                    WebkitBackgroundClip: 'text', 
                    WebkitTextFillColor: 'transparent',
                    fontFamily: "'Press Start 2P', cursive",
                    fontSize: '0.95em', 
                    textShadow: '1px 1px 0px rgba(0,0,0,0.2)',
                    paddingRight: '1px', // Fine-tune spacing
                  }}>
                  Prime
                </span>
                <span className="text-emerald-400 font-medium" 
                  style={{ 
                    fontFamily: "'Press Start 2P', cursive",
                    fontSize: '0.85em',
                    marginLeft: '-2px', // Negative margin to bring closer
                  }}>
                  dep
                </span>
                {/* Pixel-style controller icon */}
                <svg width="22" height="20" viewBox="0 0 22 20" className="ml-1">
                  <rect x="2" y="6" width="18" height="8" rx="4" fill="#10b981" />
                  <circle cx="6" cy="10" r="2.5" fill="#312e81" />
                  <circle cx="16" cy="10" r="2.5" fill="#312e81" />
                  <rect x="9" y="8" width="4" height="1.5" fill="#312e81" />
                  <rect x="9" y="11" width="4" height="1.5" fill="#312e81" />
                </svg>
              </a>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="block md:hidden">
            <button onClick={toggleMenu} className="text-gray-800 dark:text-white focus:outline-none">
              {isMenuOpen ? (
                <FaTimes size={24} />
              ) : (
                <div className="flex flex-col space-y-1">
                  <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
                  <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
                  <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
                </div>
              )}
            </button>
          </div>

          {/* Desktop Search Bar and Icons */}
          <div className="hidden md:flex space-x-6 items-center">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Search products..."
                className="p-2 border border-gray-300 rounded-md focus:outline-none focus:border-primary text-black pl-8"
              />
              <FaSearch className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500" />
              {/* Place ShoppingBag beside search bar */}
              <div className="ml-4">
                <ShoppingBag totalItems={totalItems} className="text-gray-800 dark:text-white" />
              </div>
            </div>
            {/* Replace WishlistButton with a Link */}
            <Link href="/wishlist" className="text-gray-800 dark:text-white hover:text-pink-500 transition-colors p-2" aria-label="View Wishlist">
              <FaHeart size={22} />
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Menu - Updated for better visibility and structure */}
      {isMenuOpen && (
        <div 
          className="md:hidden bg-white dark:bg-gray-800 shadow-lg absolute left-0 right-0 z-[1050]"
          style={{
            top: `${NAVBAR_HEIGHT}px`, // Position right below navbar
            maxHeight: 'calc(100vh - 80px)',
            overflowY: 'auto'
          }}
        >
          <div className="py-4 px-4">
            {/* Search Bar for Mobile */}
            <div className="relative mb-6">
              <input
                type="text"
                placeholder="Search products..."
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:border-primary text-black pl-10"
              />
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
            </div>

            {/* Navigation Links - More visible styling */}
            <div className="flex flex-col space-y-2 mb-4">
              <h3 className="font-bold text-lg mb-1 pl-2 text-indigo-900">Navigation</h3>
              {menuItems.map((item) => (
                <Link key={item.href} href={item.href} legacyBehavior>
                  <a
                    className={`block py-3 px-4 rounded-md ${
                      pathname === item.href
                        ? "bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-200 font-bold"
                        : "text-indigo-900 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-700"
                    }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                </Link>
              ))}
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 my-3"></div>
            
            {/* Quick Actions */}
            <div className="flex flex-wrap justify-between gap-2 mb-4">
              <Link href="/wishlist" className="flex flex-1 items-center justify-center py-3 px-4 bg-pink-50 dark:bg-pink-900 rounded-md" onClick={() => setIsMenuOpen(false)}>
                <FaHeart size={20} className="text-pink-600 dark:text-pink-300 mr-2" />
                <span className="text-indigo-900 dark:text-white">Wishlist</span>
              </Link>
              
              {/* Modified to prevent close menu when shopping bag is clicked */}
              <div 
                className="flex flex-1 items-center justify-center py-3 px-4 bg-indigo-50 dark:bg-indigo-900 rounded-md cursor-pointer"
                onClick={(e) => {
                  // Don't close the menu when clicking inside the shopping bag container
                  e.stopPropagation();
                }}
              >
                <div className="flex items-center">
                  <ShoppingBag totalItems={totalItems} className="text-indigo-600 dark:text-indigo-300 mr-2" />
                  <span className="text-indigo-900 dark:text-white">Cart ({totalItems})</span>
                </div>
              </div>
            </div>
            
            {/* Close Button */}
            <button
              onClick={() => setIsMenuOpen(false)}
              className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-md font-medium mt-2"
            >
              Close Menu
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;