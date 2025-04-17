"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaSearch, FaHeart, FaTimes } from 'react-icons/fa';
import { signIn, signOut, useSession } from "next-auth/react";
import ShoppingBag from "@/components/ShoppingBag";
import { useCart } from "@/context/CartContext";
import WishlistButton from "@/components/WishlistButton";

// Remove the font import
// import '@fontsource/sporty-tee-distressed'; // or '@fontsource/mansfield'

export const Navbar = () => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // New state for dropdown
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isDropdownOpen && !(event.target as HTMLElement).closest('.dropdown')) {
        setIsDropdownOpen(false);
      }
    };

    const handleScroll = () => {
      if (isDropdownOpen) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("scroll", handleScroll);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("scroll", handleScroll); // Fixed: Added the missing callback function
    };
  }, [isDropdownOpen]);

  return (
    <nav className={`bg-white dark:bg-gray-800 shadow-lg fixed top-11 left-0 w-full z-50`}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          {/* Dropdown Menu for desktop */}
          <div className="hidden md:block relative mr-5 dropdown">
            <button
              onClick={toggleDropdown}
              className="text-gray-800 dark:text-white py-2 px-2 rounded focus:outline-none"
            >
              {/* Three Vertical Lines Icon */}
              <div className="flex flex-col space-y-1">
                <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
                <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
                <span className="block w-5 h-0.5 bg-gray-800 dark:bg-white"></span>
              </div>
            </button>
            {isDropdownOpen && (
              <div className="absolute left-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg z-10">
                {menuItems.map((item) => (
                  <Link key={item.href} href={item.href} legacyBehavior>
                    <a
                      className="block py-2 px-4 text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600"
                      onClick={() => setIsDropdownOpen(false)} // Close dropdown on click
                    >
                      {item.label}
                    </a>
                  </Link>
                ))}
              </div>
            )}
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

          {/* Logo - Updated to use Press Start 2P font to match retro theme */}
          <Link href={isDashboard ? "/dashboard" : "/"} legacyBehavior>
            <a className="text-3xl text-indigo-900 dark:text-white" 
               style={{ 
                 fontFamily: "'Press Start 2P', cursive", 
                 display: 'flex', 
                 alignItems: 'left',
                 letterSpacing: '-1px' // Tighten spacing slightly for better fit
               }}>
              Prime<span className="text-emerald-300">dep</span>
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" className="text-emerald-300 mx-1">
                <circle cx="3" cy="10" r="3" />
                <rect x="6" y="9" width="8" height="2" />
                <circle cx="17" cy="10" r="3" />
              </svg>
            </a>
          </Link>

          {/* Desktop Search Bar and Shopping Bag */}
          <div className="hidden md:flex space-x-6 items-center">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                className="p-2 border border-gray-300 rounded-md focus:outline-none focus:border-primary text-black pl-8"
              />
              <FaSearch className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500" />
            </div>
            <WishlistButton className="mx-2" />
            <ShoppingBag totalItems={totalItems} className="text-gray-800 dark:text-white" />
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-800 shadow-lg">
          <div className="pt-2 pb-4 px-4">
            {/* Search Bar for Mobile */}
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Search products..."
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:border-primary text-black pl-8"
              />
              <FaSearch className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500" />
            </div>

            {/* Menu links for mobile */}
            <div className="flex flex-col space-y-2">
              {isDashboard ? (
                <>
                  {session?.user ? (
                    <>
                      <span className="text-primary mx-2">{session.user?.name}</span>
                      <button onClick={() => signOut()} className="text-primary hover:text-primary-dark mx-2">
                        Logout
                      </button>
                      <Link href="/admin/edit-product-descriptions" legacyBehavior>
                        <a className="text-primary mx-2">Edit Descriptions</a>
                      </Link>
                    </>
                  ) : (
                    <button onClick={() => signIn()} className="text-primary hover:text-primary-dark mx-2">
                      Sign In
                    </button>
                  )}
                </>
              ) : (
                <>
                  {menuItems.map((item) => (
                    <Link key={item.href} href={item.href} legacyBehavior>
                      <a
                        className={`block py-3 px-4 rounded-md ${
                          pathname === item.href
                            ? "bg-gray-100 dark:bg-gray-700 text-primary font-bold"
                            : "text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                        }`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {item.label}
                      </a>
                    </Link>
                  ))}
                </>
              )}
            </div>
            
            {/* Wishlist and Cart Buttons */}
            <div className="mt-4 flex items-center justify-between">
              <Link href="/wishlist" className="flex items-center py-2 px-4 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                <FaHeart size={20} className="text-gray-800 dark:text-white" />
                <span className="ml-2 text-gray-800 dark:text-white">Wishlist</span>
              </Link>
              
              <div className="flex items-center py-2 px-4 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                <ShoppingBag totalItems={totalItems} className="text-gray-800 dark:text-white" />
                <span className="ml-2 text-gray-800 dark:text-white">Cart ({totalItems})</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;