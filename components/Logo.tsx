import React from 'react';

const Logo: React.FC = () => {
  return (
    <div className="flex items-center">
      <span className="text-4xl font-extrabold" style={{ fontFamily: 'monospace' }}>Primed</span>
      <div className="relative mx-0.5 inline-flex items-center justify-center">
        <span className="text-4xl font-extrabold" style={{ fontFamily: 'monospace' }}>ep</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="black" style={{
          position: 'absolute',
          bottom: '4px',
          right: '-5px'
        }}>
          <circle cx="8" cy="8" r="7" stroke="black" strokeWidth="2" fill="none"/>
          <circle cx="8" cy="8" r="3" fill="black"/>
        </svg>
      </div>
      <span className="text-4xl font-extrabold ml-2" style={{ fontFamily: 'monospace' }}>p</span>
    </div>
  );
};

export default Logo;