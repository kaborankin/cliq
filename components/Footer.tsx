import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { FaFacebook, FaInstagram, FaTiktok } from 'react-icons/fa';
import { FaCcVisa, FaCcMastercard, FaCcAmex, FaCcDiscover } from 'react-icons/fa'; 
import { FaGlobe, FaChevronDown } from 'react-icons/fa';
import { SiKlarna, SiAfterpay } from 'react-icons/si';

const Footer = () => {
    const currentYear = new Date().getFullYear();
    const [showCountryMenu, setShowCountryMenu] = useState(false);
    const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState('GB');
    const [selectedCurrency, setSelectedCurrency] = useState('GBP');

    const countryRef = useRef<HTMLDivElement>(null);
    const currencyRef = useRef<HTMLDivElement>(null);

    const countries = [
        { code: 'GB', name: 'United Kingdom' },
        { code: 'US', name: 'United States' },
        { code: 'CA', name: 'Canada' }
    ];

    const currencies = [
        { code: 'GBP', symbol: '£', name: 'British Pound' },
        { code: 'USD', symbol: '$', name: 'US Dollar' },
        { code: 'EUR', symbol: '€', name: 'Euro' }
    ];

    const handleCountryChange = (countryCode: string) => {
        setSelectedCountry(countryCode);
        setShowCountryMenu(false);
        localStorage.setItem('selectedCountry', countryCode);
    };

    const handleCurrencyChange = (currencyCode: string) => {
        setSelectedCurrency(currencyCode);
        setShowCurrencyMenu(false);
        localStorage.setItem('selectedCurrency', currencyCode);
    };

    // Load saved preferences on component mount
    useEffect(() => {
        const savedCountry = localStorage.getItem('selectedCountry');
        const savedCurrency = localStorage.getItem('selectedCurrency');
        
        if (savedCountry) setSelectedCountry(savedCountry);
        if (savedCurrency) setSelectedCurrency(savedCurrency);
    }, []);

    const selectedCountryObj = countries.find(c => c.code === selectedCountry);
    const selectedCurrencyObj = currencies.find(c => c.code === selectedCurrency);

    // Close menus when clicking outside
   useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // Only close country menu if click is outside its container
            if (countryRef.current && !countryRef.current.contains(event.target as Node)) {
                setShowCountryMenu(false);
            }
            
            // Only close currency menu if click is outside its container
            if (currencyRef.current && !currencyRef.current.contains(event.target as Node)) {
                setShowCurrencyMenu(false);
            }
        };
        
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);


    const socialLinks = {
        facebook: "https://www.facebook.com/primedep",
        instagram: "https://www.instagram.com/primedepshop",
        tiktok: "https://www.tiktok.com/@primedepinfo"
    }

    return (
        <footer className="bg-gray-100 dark:bg-gray-700 mt-auto py-4">
            <div className="container mx-auto px-4">
                {/* Country and Currency Selector */}
                <div className="flex justify-center mb-4 space-x-6">
                    <div className="relative">
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowCountryMenu(!showCountryMenu);
                                setShowCurrencyMenu(false);
                            }}
                            className="flex items-center text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-1.5"
                        >
                            <FaGlobe className="mr-2 text-gray-600 dark:text-gray-400" />
                            <span className="mr-1">{selectedCountryObj?.name}</span>
                            <FaChevronDown className="text-xs text-gray-600 dark:text-gray-400" />
                        </button>
                        
                        {showCountryMenu && (
                            <div className="absolute z-10 left-0 mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-lg">
                                {countries.map((country) => (
                                    <button
                                        key={country.code}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleCountryChange(country.code);
                                        }}
                                        className={`w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                            selectedCountry === country.code ? 'bg-gray-100 dark:bg-gray-700' : ''
                                        }`}
                                    >
                                        {country.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    <div className="relative">
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                setShowCurrencyMenu(!showCurrencyMenu);
                                setShowCountryMenu(false);
                            }}
                            className="flex items-center text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-3 py-1.5"
                        >
                            <span className="mr-1">{selectedCurrencyObj?.symbol} {selectedCurrencyObj?.code}</span>
                            <FaChevronDown className="text-xs text-gray-600 dark:text-gray-400" />
                        </button>
                        
                        {showCurrencyMenu && (
                            <div className="absolute z-10 left-0 mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-lg">
                                {currencies.map((currency) => (
                                    <button
                                        key={currency.code}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleCurrencyChange(currency.code);
                                        }}
                                        className={`w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                            selectedCurrency === currency.code ? 'bg-gray-100 dark:bg-gray-700' : ''
                                        }`}
                                    >
                                        {currency.symbol} {currency.code} - {currency.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Main Footer Content */}
                <div className="flex justify-around flex-wrap items-center">
                    <div className="mb-2 text-black dark:text-gray-100 font-semibold">
                        <p>© {currentYear} primedep</p>
                    </div>
                    <div className="mb-2">
                        <h4 className="mb-1 text-black dark:text-gray-100 font-semibold">Quick Links</h4>
                        <ul className="text-sm">
                            <li><Link href="/about" className="text-black dark:text-gray-100 hover:text-primary font-semibold">Contact us</Link></li>
                            <li><Link href="/collections" className="text-black dark:text-gray-100 hover:text-primary font-semibold">Shop</Link></li>
                        </ul>
                    </div>
                </div>
                
                {/* Payment Security Section */}
                <div className="flex flex-col items-center mt-4">
                    <div className="flex space-x-2">
                        <FaCcVisa size={30} className="text-blue-500" />
                        <FaCcMastercard size={30} className="text-orange-500" />
                        <FaCcAmex size={30} className="text-blue-700" />
                        <FaCcDiscover size={30} className="text-purple-500" />
                        <SiKlarna size={30} className="text-pink-500" />
                        <SiAfterpay size={30} className="text-teal-500" /> {/* Clearpay/Afterpay */}
                    </div>
                </div>

                <div className="flex flex-col items-center mt-2 space-y-2">
                    <div className="flex space-x-6">
                        <Link href="/privacy" className="text-black dark:text-gray-300 hover:text-primary text-sm font-semibold">
                            Privacy Policy
                        </Link>
                        <Link href="/terms" className="text-black dark:text-gray-300 hover:text-primary text-sm font-semibold">
                            Terms of Use
                        </Link>
                    </div>
                    <div className="flex space-x-4">
                        <Link href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                            <FaFacebook size={20}/>
                        </Link>
                        <Link href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                            <FaInstagram size={20} />
                        </Link>
                        <Link href={socialLinks.tiktok} target="_blank" rel="noopener noreferrer" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                            <FaTiktok size={20}/>
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;