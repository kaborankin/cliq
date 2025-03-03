// ReviewList.tsx
import React from 'react';
import { StarRating } from './StarRating';
import { ReviewDocument } from "@/models/review";

interface ReviewListProps {
    reviews: ReviewDocument[];
}

const ReviewList: React.FC<ReviewListProps> = ({ reviews }) => {
    const maskUsername = (email: string | undefined) => {
        if (!email) return 'Anonymous';
        const [name, domain] = email.split('@');
        const maskedName = name.slice(0, 1) + "*****";
        return `${maskedName}@${domain}`;
    };

    return (
        <div className="mt-4 max-h-[600px] overflow-y-auto">
            <h3 className="text-xl font-semibold mb-2">Submitted Reviews</h3>
            {reviews.map((review, index) => (
                <div key={index} className="border-b py-2">
                    <p className="text-gray-700 text-sm font-semibold">{maskUsername(review.email)}</p>
                    <div className="flex space-x-2">
                        <StarRating rating={review.rating} />
                    </div>
                    <p className="whitespace-pre-line text-right">{review.text}</p>
                    <p className="text-gray-500 text-xs mt-1 text-right">
                        {review && review.createdAt
                            ? review.createdAt instanceof Date
                                ? review.createdAt.toISOString().slice(0, 10)
                                : new Date(review.createdAt).toISOString().slice(0, 10)
                            : 'Invalid Date'}
                    </p>
                </div>
            ))}
        </div>
    );
};

export default ReviewList;