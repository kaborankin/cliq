// useReviews.tsx
import { useState, useEffect, useCallback } from 'react';
import { ReviewDocument } from "@/models/review";

interface UseReviewsResult {
    reviews: ReviewDocument[];
    loading: boolean;
    error: string | null;
    addReview: (review: ReviewDocument) => void;
    refreshReviews: () => void;
}

const useReviews = (productId: number): UseReviewsResult => {
    const [reviews, setReviews] = useState<ReviewDocument[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refresh, setRefresh] = useState(false);

    const refreshReviews = useCallback(() => {
        setRefresh(prev => !prev); // Toggle the refresh state
    }, []);

    useEffect(() => {
        const fetchReviews = async () => {
            setLoading(true);
            try {
                const response = await fetch(`/api/reviews?productId=${productId}`);
                if (response.ok) {
                    const data = await response.json();
                    setReviews(data.reviews); //No Email Filter
                    setError(null);
                } else {
                    console.error("Error fetching reviews:", response.statusText);
                    setError("Failed to fetch reviews");
                }
            } catch (err: unknown) {
                console.error("Error fetching reviews:", err);
                setError("An unexpected error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, [productId, refresh]);

    const addReview = useCallback((review: ReviewDocument) => {
        setReviews(prevReviews => [review, ...prevReviews]);
    }, []);

    return { reviews, loading, error, addReview, refreshReviews };
};

export default useReviews;