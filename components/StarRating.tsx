// components/StarRating.tsx
import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
    rating: number;
    setRating?: (rating: number) => void;
  }

export const StarRating: React.FC<StarRatingProps> = ({ rating, setRating }) => {
  const handleClick = (star:number) => {
    if (setRating) {
        setRating(star)
    }
  }

  return (
    <div className="flex items-center">
      {[...Array(5)].map((_, index) => {
        const starValue = index + 1;
        return (
            <button
                key={index}
                onClick={() => handleClick(starValue)}
                aria-label={`Rate ${starValue} of 5 stars`}
                 disabled={!setRating}
                className={cn(
                  "text-gray-300",
                  starValue <= rating && "text-yellow-500",
                  setRating ? 'cursor-pointer': '',
                  "bg-none border-none p-0 m-0", // Remove any default styles of button
                "text-xl" // set text size
                 )}
            >
              <Star size={20}  />
            </button>
        );
      })}
    </div>
  );
};