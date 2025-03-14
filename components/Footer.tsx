import Link from 'next/link';
import { FaFacebook, FaInstagram, FaTiktok } from 'react-icons/fa';
import { FaCcVisa, FaCcMastercard, FaCcAmex, FaCcDiscover } from 'react-icons/fa'; // Import credit card icons

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const socialLinks = {
        facebook: "https://www.facebook.com/cliqsaver",
        instagram: "https://www.instagram.com/cliqsaver",
        tiktok: "https://www.tiktok.com/@your_tiktok_username"
    }

    return (
        <footer className="bg-gray-100 dark:bg-gray-700 mt-auto py-4">
            <div className="container mx-auto px-4">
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
                    <p className="text-gray-600 dark:text-gray-300 text-sm font-semibold mb-2">
                        Secured payments by Stripe
                    </p>
                    <div className="flex space-x-2">
                        <FaCcVisa size={30} className="text-blue-500" />
                        <FaCcMastercard size={30} className="text-orange-500" />
                        <FaCcAmex size={30} className="text-blue-700" />
                        <FaCcDiscover size={30} className="text-purple-500" />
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