"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaSearch, FaHeart } from 'react-icons/fa';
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
          {/* Dropdown Menu */}
          <div className="hidden md:block relative mr-5 dropdown"> {/* Added mr-2 to reduce space and dropdown class */}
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

          <Link href={isDashboard ? "/dashboard" : "/"} legacyBehavior>
            <a className="text-4xl font-extrabold text-black" style={{ fontFamily: 'monospace', fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
              Primedup
              <svg width="20" height="20" viewBox="0 0 20 20" fill="black" style={{ verticalAlign: 'middle', marginLeft: '2px', marginRight: '2px' }}>
                <circle cx="3" cy="10" r="3" />
                <rect x="6" y="9" width="8" height="2" />
                <circle cx="17" cy="10" r="3" />
              </svg>
              
            </a>
          </Link>

          {/* Search Bar and Shopping Bag on the Right */}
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
      {isMenuOpen && (
        <div className="md:hidden">
          <div className="flex flex-col space-y-4 px-4 pb-4">
            {isDashboard ? (
              <>
                {session?.user ? (
                  <>
                   <span className="text-primary mx-2">{session.user?.name}</span>
                    <button onClick={() => signOut()} className="text-primary hover:text-primary-dark mx-2">
                      Logout
                    </button>
                    <Link href="/admin/edit-product-descriptions">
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
                      className={`block py-3 px-6 border-b border-gray-200 dark:border-gray-700 transition-colors ${
                        pathname === item.href
                          ? "text-primary font-bold bg-gray-50 dark:bg-gray-800"
                          : "text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  </Link>
                ))}
                <FaSearch size={24} className="text-gray-800 dark:text-white" />
                <Link href="/wishlist">
                  <div className="flex items-center py-3 px-6 border-b border-gray-200 dark:border-gray-700">
                    <FaHeart size={24} className="text-gray-800 dark:text-white" />
                    <span className="ml-2">Wishlist</span>
                  </div>
                </Link>
                <ShoppingBag totalItems={totalItems} className="text-gray-800 dark:text-white" />
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;