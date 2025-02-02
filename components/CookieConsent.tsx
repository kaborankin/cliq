// components/CookieConsent.tsx
"use client"; // This directive ensures the component is treated as a client component

import React from 'react';
import { useAcceptCookies } from '@/lib/useAcceptCookies';

const CookieConsent: React.FC = () => {
  const { acceptedCookies, acceptCookies, rejectCookies, getPrivacyPolicyUrl } = useAcceptCookies();

  if (acceptedCookies !== undefined) {
    return null; // Don't render if cookies have already been accepted or rejected
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black text-white p-4">
      <p>
        We use cookies to enhance your experience. 
        <a href={getPrivacyPolicyUrl()} className="underline"> Learn more</a>.
      </p>
      <div className="flex justify-end mt-2">
        <button onClick={acceptCookies} className="mr-2 bg-green-600 text-white py-1 px-3 rounded">
          Accept
        </button>
        <button onClick={rejectCookies} className="bg-red-600 text-white py-1 px-3 rounded">
          Reject
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;