"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { FaBars, FaTimes, FaSearch, FaMoon, FaSun } from 'react-icons/fa';
import { signIn, signOut, useSession } from "next-auth/react";
import ShoppingBag from "@/components/ShoppingBag";
import { useCart } from "@/context/CartContext";

// Remove the font import
// import '@fontsource/sporty-tee-distressed'; // or '@fontsource/mansfield'

export const Navbar = () => {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { data: session } = useSession();
  const { state } = useCart();
  const totalItems = state.items.reduce((total, item) => total + item.quantity, 0);
  const isDashboard = pathname?.startsWith('/dashboard') ?? false;

  useEffect(() => {
    // Ensure default theme is light unless explicitly set
    if (!theme) {
        setTheme("light");
       setIsDarkMode(false);
    }  else {
         setIsDarkMode(theme === "dark");
     }
  }, [theme, setTheme]);

  const menuItems = [
    { href: "/", label: "Home" },
    { href: "/collections", label: "Shop" },
    { href: "/about", label: "About" },
    { href: "/faq", label: "FAQ" },
    { href: "/returns", label: "Returns" },
  ];

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleTheme = () => {
    setTheme(isDarkMode ? 'light' : 'dark');
  };

  return (
    <nav className={`bg-white dark:bg-gray-800 shadow-lg fixed top-11 left-0 w-full z-50`}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link href={isDashboard ? "/dashboard" : "/"} legacyBehavior>
            <a className="text-4xl font-extrabold text-black" style={{ fontFamily: 'Cookie', fontWeight: 'bold' }}>CliqSaver</a>
          </Link>
          <div className="md:hidden">
            <button onClick={toggleMenu} className="text-gray-800 dark:text-white">
              {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
          <div className="hidden md:flex space-x-6 items-center">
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
                      className={`font-bold transition-colors ${
                        pathname === item.href
                          ? isDarkMode
                            ? "text-primary font-bold"
                            : "text-primary font-bold"
                          : isDarkMode
                          ? "text-gray-300"
                          : "text-gray-700"
                      }`}
                    >
                      {item.label}
                    </a>
                  </Link>
                ))}
                 <button onClick={toggleTheme} className="text-gray-800 dark:text-white">
                  {isDarkMode ? <FaSun size={24} /> : <FaMoon size={24} />}
                 </button>
                   <FaSearch size={24} className="text-gray-800 dark:text-white" />
                   <ShoppingBag totalItems={totalItems} className="text-gray-800 dark:text-white" />
              </>
            )}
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
                  <button onClick={toggleTheme} className="text-gray-800 dark:text-white">
                  {isDarkMode ? <FaSun size={24} /> : <FaMoon size={24} />}
                 </button>
                <FaSearch size={24} className="text-gray-800 dark:text-white" />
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