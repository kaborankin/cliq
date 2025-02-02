import React from 'react';
import { XCircleIcon } from '@heroicons/react/24/solid';

interface ErrorMessageProps {
  message: string;
  className?: string;
  showIcon?: boolean;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  className = '',
  showIcon = true,
}) => {
  if (!message) return null;

  return (
    <div className={`flex items-center text-red-600 ${className}`}>
      {showIcon && (
        <XCircleIcon className="h-5 w-5 mr-2" />
      )}
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};

export default ErrorMessage;
// Compare this snippet from components/ui/LoadingSpinner.tsx:
// import React from 'react';
// 
// interface LoadingSpinnerProps {
//   fullScreen?: boolean;
//   size?: 'small' | 'medium' | 'large';
// }
// 
// const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
//   fullScreen = false,
//   size = 'medium'
// }) => {
//   const sizeClasses = {
//     small: 'h-6 w-6 border-t-2 border-b-2',
//     medium: 'h-12 w-12 border-t-4 border-b-4',
//     large: 'h-32 w-32 border-t-[10px] border-b-[10px]'
//   };
// 
//   const wrapperClasses = fullScreen 
//     ? 'flex justify-center items-center h-screen'
//     : 'flex justify-center items-center';
// 
//   return (
//     <div className={wrapperClasses}>
//       <div className={`animate-spin rounded-full border-blue-500 ${sizeClasses[size]}`} />
//     </div>
//   );
// };
// 
// export default LoadingSpinner;
// Compare this snippet from components/ui/ErrorMessage.tsx:
// import React from 'react';
// import { XCircleIcon } from '@heroicons/react/24/solid';
// 
// interface ErrorMessageProps {
//   message: string;
//   className?: string;
//   showIcon?: boolean;
// }
// 
// const ErrorMessage: React.FC<ErrorMessageProps> = ({
//   message,
//   className = '',
//   showIcon = true,
// }) => {
//   if (!message) return null;
// 
//   return (
//     <div className={`flex items-center text-red-600 ${className}`}>
//       {showIcon && (
//         <XCircleIcon className="h-5 w-5 mr-2" />
//       )}
//       <span className="text-sm font-medium">{message}</span>
//     </div>
//   );
// };
// 
// export default ErrorMessage;
