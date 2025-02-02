import Cookies from 'js-cookie';
import { useEffect, useState } from 'react';

const COOKIE_NAME = 'accept_cookies';
const COOKIE_EXPIRATION_DAYS = 365;
const SESSION_KEY = 'cookie_notice_shown';

export const useAcceptCookies = () => {
  const [acceptedCookies, setAcceptedCookies] = useState<boolean | undefined>(undefined);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if banner was already shown this session
    const bannerShown = sessionStorage.getItem(SESSION_KEY);
    
    // Check existing cookie preference
    const cookieValue = Cookies.get(COOKIE_NAME);
    
    if (!bannerShown && !cookieValue) {
      setShowBanner(true);
      // Mark banner as shown for this session
      sessionStorage.setItem(SESSION_KEY, 'true');
    }

    if (cookieValue) {
      setAcceptedCookies(cookieValue === 'accepted');
    }
  }, []);

  const acceptCookies = () => {
    Cookies.set(COOKIE_NAME, 'accepted', { 
      expires: COOKIE_EXPIRATION_DAYS,
      sameSite: 'strict'
    });
    setAcceptedCookies(true);
    setShowBanner(false);
  };
  
  const rejectCookies = () => {
    Cookies.set(COOKIE_NAME, 'rejected', { 
      expires: COOKIE_EXPIRATION_DAYS,
      sameSite: 'strict'
    });
    setAcceptedCookies(false);
    setShowBanner(false);
  };

  const clearCookies = () => {
    Cookies.remove(COOKIE_NAME);
    sessionStorage.removeItem(SESSION_KEY);
    setAcceptedCookies(undefined);
    setShowBanner(true);
  };

  return {
    acceptedCookies,
    showBanner,
    acceptCookies,
    rejectCookies,
    clearCookies,
    getPrivacyPolicyUrl: () => '/PrivacyNotice'
  };
};