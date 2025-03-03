// RatingDistribution.tsx
import React, { useMemo } from 'react';
import { StarRating } from './StarRating';
import { ReviewDocument } from "@/models/review";

interface RatingDistributionProps {
    reviews: ReviewDocument[];
}

const RatingDistribution: React.FC<RatingDistributionProps> = ({ reviews }) => {
    const averageRating = useMemo(() => {
        if (!reviews || reviews.length === 0) return 0;
        const totalRatings = reviews.reduce((sum, review) => sum + review.rating, 0);
        return parseFloat((totalRatings / reviews.length).toFixed(1));
    }, [reviews]);

    const ratingDistribution = useMemo(() => {
        if (!reviews) return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }

        const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        reviews.forEach((review) => {
            counts[review.rating as keyof typeof counts]++;
        });
        const total = reviews.length;

        const percentages = {
            1: total > 0 ? Math.round((counts[1] / total) * 100) : 0,
            2: total > 0 ? Math.round((counts[2] / total) * 100) : 0,
            3: total > 0 ? Math.round((counts[3] / total) * 100) : 0,
            4: total > 0 ? Math.round((counts[4] / total) * 100) : 0,
            5: total > 0 ? Math.round((counts[5] / total) * 100) : 0,
        }

        return percentages;

    }, [reviews]);
    return (
        <div className="mb-2">
            <div className="flex items-center mb-2">
                <StarRating rating={averageRating} />
                <span className="text-xl ml-1 font-semibold">{averageRating} out of 5</span>
            </div>
            <p className="mb-4 text-gray-600">{reviews.length} global ratings</p>
            {Object.entries(ratingDistribution).reverse().map(([star, percentage]) => (
                <div key={star} className="flex items-center py-1">
                    <span className="font-semibold mr-2">{star} star</span>
                    <div className="relative w-3/4 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                            className="absolute h-full bg-primary rounded-full"
                            style={{ width: `${percentage}%` }}
                        ></div>
                    </div>
                    <span className="ml-2">{percentage}%</span>
                </div>
            ))}

        </div>
    )
};

export default RatingDistribution;