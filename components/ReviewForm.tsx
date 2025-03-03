// ReviewForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { StarRating } from './StarRating';
import { cn } from '@/lib/utils';

interface ReviewFormProps {
    onSubmit: (data: { rating: number, text: string }) => Promise<void>;
    disabled: boolean;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ onSubmit, disabled }) => {
    const { register, handleSubmit, watch, setValue } = useForm<{ rating: number, text: string }>({
        defaultValues: {
            rating: 0,  // Start with no rating selected
            text: ''
        }
    });

    const rating = watch("rating"); // Watch the rating value

    const handleRatingChange = (value: number) => {
        setValue("rating", value); // Update the rating in the form
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 w-3/4">
            <div className="w-1/4 pr-4">
                <StarRating rating={rating} setRating={handleRatingChange} />
                {rating > 0 && <p>You rated this: {rating} star(s)</p>} {/* Show the rating */}
            </div>

            <textarea
                {...register("text", { required: "Please enter a review." })}
                className="w-full border p-2 rounded-md mb-2 mt-4"
                rows={3}
                placeholder="Write your review here..."
            />

            <button
                type="submit"
                disabled={disabled || rating === 0}  // Disable submit if not signed in OR no rating
                className={cn(
                    "bg-primary text-white px-4 py-2 rounded disabled:bg-gray-400",
                    disabled || rating === 0
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-primary-dark transition-colors"
                )}
            >
                Submit Review
            </button>
        </form>
    );
};

export default ReviewForm;