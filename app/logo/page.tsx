'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function LogoPage() {
  const router = useRouter();
  
  // Allow escape key to go back to home
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        router.push('/');
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white p-10">
      {/* Header with instructions */}
      <div className="mb-10 text-center">
        <h1 className="text-lg text-gray-500 mb-2">Brand Logo Display</h1>
        <p className="text-sm text-gray-400">Take a screenshot of the logo for use in branding materials</p>
        <p className="text-xs text-gray-400 mt-1">Press ESC to return to home page</p>
      </div>
      
      {/* Logo display area with different sizes */}
      <div className="grid gap-20">
        {/* Large logo */}
        <div className="flex flex-col items-center">
          <p className="text-sm text-gray-400 mb-4">Large</p>
          <div className="p-10 border border-gray-100 rounded-lg shadow-sm flex items-center justify-center">
            <div className="flex items-center" style={{ letterSpacing: '-0.05em' }}>
              <span className="font-extrabold" 
                style={{ 
                  background: 'linear-gradient(135deg, #312e81, #4338ca)',
                  WebkitBackgroundClip: 'text', 
                  WebkitTextFillColor: 'transparent',
                  fontFamily: "'Press Start 2P', cursive",
                  fontSize: '48px', 
                  textShadow: '2px 2px 0px rgba(0,0,0,0.2)',
                  paddingRight: '1px',
                }}>
                Prime
              </span>
              <span className="text-emerald-400 font-medium" 
                style={{ 
                  fontFamily: "'Press Start 2P', cursive",
                  fontSize: '42px',
                  marginLeft: '-3px',
                }}>
                dep
              </span>
              {/* Pixel-style controller icon */}
              <svg width="50" height="45" viewBox="0 0 22 20" className="ml-2">
                <rect x="2" y="6" width="18" height="8" rx="4" fill="#10b981" />
                <circle cx="6" cy="10" r="2.5" fill="#312e81" />
                <circle cx="16" cy="10" r="2.5" fill="#312e81" />
                <rect x="9" y="8" width="4" height="1.5" fill="#312e81" />
                <rect x="9" y="11" width="4" height="1.5" fill="#312e81" />
              </svg>
            </div>
          </div>
        </div>
        
        {/* Medium logo */}
        <div className="flex flex-col items-center">
          <p className="text-sm text-gray-400 mb-4"></p>
          <div className="p-10 border border-gray-100 rounded-lg shadow-sm flex items-center justify-center">
            <div className="flex items-center" style={{ letterSpacing: '-0.05em' }}>
              <span className="font-extrabold" 
                style={{ 
                  background: 'linear-gradient(135deg, #312e81, #4338ca)',
                  WebkitBackgroundClip: 'text', 
                  WebkitTextFillColor: 'transparent',
                  fontFamily: "'Press Start 2P', cursive",
                  fontSize: '36px', 
                  textShadow: '1.5px 1.5px 0px rgba(0,0,0,0.2)',
                  paddingRight: '1px',
                }}>
                Prime
              </span>
              <span className="text-emerald-400 font-medium" 
                style={{ 
                  fontFamily: "'Press Start 2P', cursive",
                  fontSize: '32px',
                  marginLeft: '-2px',
                }}>
                dep
              </span>
              {/* Pixel-style controller icon */}
              <svg width="35" height="30" viewBox="0 0 22 20" className="ml-1">
                <rect x="2" y="6" width="18" height="8" rx="4" fill="#10b981" />
                <circle cx="6" cy="10" r="2.5" fill="#312e81" />
                <circle cx="16" cy="10" r="2.5" fill="#312e81" />
                <rect x="9" y="8" width="4" height="1.5" fill="#312e81" />
                <rect x="9" y="11" width="4" height="1.5" fill="#312e81" />
              </svg>
            </div>
          </div>
        </div>
        
        {/* Small logo */}
        <div className="flex flex-col items-center">
          <p className="text-sm text-gray-400 mb-4"></p>
          <div className="p-10 border border-gray-100 rounded-lg shadow-sm flex items-center justify-center">
            <div className="flex items-center" style={{ letterSpacing: '-0.05em' }}>
              <span className="font-extrabold" 
                style={{ 
                  background: 'linear-gradient(135deg, #312e81, #4338ca)',
                  WebkitBackgroundClip: 'text', 
                  WebkitTextFillColor: 'transparent',
                  fontFamily: "'Press Start 2P', cursive",
                  fontSize: '20px', 
                  textShadow: '1px 1px 0px rgba(0,0,0,0.2)',
                  paddingRight: '1px',
                }}>
                Prime
              </span>
              <span className="text-emerald-400 font-medium" 
                style={{ 
                  fontFamily: "'Press Start 2P', cursive",
                  fontSize: '18px',
                  marginLeft: '-2px',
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
