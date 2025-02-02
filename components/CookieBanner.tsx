import Link from 'next/link';
import { useAcceptCookies } from '@/lib/useAcceptCookies';

export const CookieBanner = () => {
  const { showBanner, acceptCookies, rejectCookies } = useAcceptCookies();

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 shadow-lg z-50 p-4">
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 md:mb-0">
          We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies.
          Read our <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link> and
          <Link href="/terms" className="text-primary hover:underline ml-1">Terms of Use</Link>.
        </p>
        <div className="flex space-x-4">
          <button
            onClick={acceptCookies}
            className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark"
          >
            Accept
          </button>
          <button
            onClick={rejectCookies}
            className="bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 px-4 py-2 rounded hover:bg-gray-300 dark:hover:bg-gray-700"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
};
