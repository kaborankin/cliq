'use client';

import React from 'react';
import { FaExternalLinkAlt } from 'react-icons/fa';
import Image from 'next/image';

interface ReviewsSectionProps {
  className?: string;
  trustpilotUrl?: string;
  leaveReviewUrl?: string;
}

const ReviewsSection: React.FC<ReviewsSectionProps> = ({ 
  className = '',
  trustpilotUrl = 'https://uk.trustpilot.com/review/primedep.com', // Default TrustPilot review page
  leaveReviewUrl = 'https://uk.trustpilot.com/evaluate/primedep.com' // Default TrustPilot write review page
}) => {
  // Remove the unused renderStars function

  return (
    <section className={`py-8 ${className}`}>
      <div className="border-4 border-gray-200 bg-white p-4 rounded-lg mb-8 text-center shadow-md">
        <h2 className="text-2xl lg:text-3xl font-bold text-primary">Customer Reviews</h2>
        <p className="mt-2 text-gray-600">Based on reviews from real customers</p>
      </div>

      <div className="text-center bg-yellow-50 p-8 border-4 border-gray-200 rounded-lg shadow-md mb-8">
        <p className="text-xl text-indigo-900 mb-6">
          We value your feedback! Read what others have to say about us or share your own experience.
        </p>
            
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a 
            href={trustpilotUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-md transition-colors border-2 border-indigo-800 flex items-center justify-center"
          >
            <span>Read All Reviews</span>
            <FaExternalLinkAlt className="ml-2 text-sm" />
          </a>
          <a 
            href={leaveReviewUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-md transition-colors border-2 border-emerald-800 flex items-center justify-center"
          >
            <span>Leave a Review</span>
            <FaExternalLinkAlt className="ml-2 text-sm" />
          </a>
        </div>
      </div>

      <div className="text-center">
        <div className="inline-flex items-center bg-white px-4 py-2 rounded-full border-2 border-gray-200">
          {/* Replace img with next/image */}
          <Image 
            src="https://cdn.trustpilot.net/brand-assets/1.3.0/logo-black.svg" 
            alt="Trustpilot" 
            width={24}
            height={24}
            className="mr-2"
          />
          <span className="text-sm font-medium">Verified reviews on Trustpilot</span>
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
