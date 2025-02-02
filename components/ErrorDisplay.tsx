// components/ErrorDisplay.tsx
import React from 'react';

interface ErrorDisplayProps {
   message: string;
 }

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message }) => {
  return (
     <div className="p-4">
        <h2 className="text-xl font-bold mb-4 text-red-500">{message}</h2>
      </div>
   );
};

export default ErrorDisplay;