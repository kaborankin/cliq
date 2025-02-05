"use client";

import React, { useState, useCallback, useEffect, useMemo } from "react"; // added useMemo
import Image from "next/image";
import { useForm } from "react-hook-form";
import { StarRating } from "./StarRating";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import { ReviewDocument } from "@/models/review";
import { Modal } from "@/components/ui/modal"; // Import the new Modal Component


interface ReviewSectionProps {
    productId: number
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({productId}) => {
    const [reviews, setReviews] = useState<ReviewDocument[]>([]);
    const [reviewImages, setReviewImages] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false); // new state for modal
    const { toast } = useToast()
    const { register, handleSubmit, reset, setValue, watch, formState: {errors}  } = useForm<{ rating: number, text: string, imageUrls: string[]}>({
        defaultValues: {
            rating: 5,
            text: '',
            imageUrls: []
        }
    });

    const rating = watch("rating");

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const response = await fetch(`/api/reviews?productId=${productId}`);
                if(response.ok){
                    const data = await response.json()
                    setReviews(data.reviews);
                }else{
                    console.error("Error fetching reviews:", response.statusText)
                    toast({
                        title: "Error fetching reviews",
                        description: "There was an error when attempting to load reviews, please try again later."
                    })
                }

            }catch(error) {
                console.error("Error fetching reviews:", error)
                toast({
                    title: "Error fetching reviews",
                    description: "There was an error when attempting to load reviews, please try again later."
                })
            }
        }

        fetchReviews();

    }, [productId, toast])


    const handleAddImage = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        if(!event.target.files || event.target.files.length === 0){
            setReviewImages([])
            return;
        }

        const file = event.target.files[0]
        if(file) {
            const reader = new FileReader();

            reader.onload = (e) => {
                if(e.target?.result)
                    setReviewImages([e.target.result.toString()])
            };
            reader.readAsDataURL(file);
        }
    }, []);

    const onSubmit = async (data : {rating: number, text: string}) => {
        setIsSubmitting(true);

        try {
            const response = await fetch(`/api/reviews`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({...data, productId: productId, images: reviewImages }),
            });
            if(response.ok){
                reset();
                setReviewImages([]);
                toast({
                    title: 'Review Submitted',
                    description: "Your review has been submitted successfully!"
                })
                const newReview = await response.json()
                setReviews(prev => [newReview, ...prev]);

            }else{
                console.error("Error submitting reviews:", response.statusText)
                toast({
                    title: "Error submitting reviews",
                    type: "error", // changed from 'destructive' to 'error'
                    description: "There was an error when attempting to submit your reviews, please try again later."
                })
            }

        }catch(error){
            console.error("Error submitting reviews:", error)
            toast({
                title: "Error submitting reviews",
                type: "error", // changed from 'destructive' to 'error'
                description: "There was an error when attempting to submit your reviews, please try again later."
            })
        }finally{
            setIsSubmitting(false);

        }
    }


    const averageRating = useMemo(() => {
        if (!reviews || reviews.length === 0) return 0;
        const totalRatings = reviews.reduce((sum, review) => sum + review.rating, 0);
        return parseFloat((totalRatings / reviews.length).toFixed(1));
    }, [reviews]);

    const ratingDistribution = useMemo(() => {
        if (!reviews) return {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}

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
    const toggleModal = () => {
        setIsModalOpen(!isModalOpen)
    }


    return (
        <section className="my-8 border-t pt-6">
            <h2 className="text-2xl font-semibold mb-4">Customer Reviews</h2>
            <div className="flex items-start mb-6">
                <div className="mr-6">
                    {/* Average rating display */}
                    <div className="flex items-center mb-2">
                        <StarRating rating={averageRating} />
                        <span className="text-xl ml-1 font-semibold">{averageRating} out of 5</span>
                    </div>
                    <p className="mb-4 text-gray-600">{reviews.length} global ratings</p>
                    {/* Ratings distribution bar */}
                    <div className="mb-2">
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
                        <button onClick={toggleModal} className="mt-2 text-sm text-blue-500">How customer reviews and ratings work</button>
                    </div>
                </div>
                {/* Review submission form */}
                <div className="flex-1">
                    <form onSubmit={handleSubmit(onSubmit)} className="mt-4">
                        <StarRating rating={rating} setRating={(value)=> setValue("rating", value)} />
                        <textarea
                            {...register("text", { required: "Please enter a review."})}
                            className="w-full border p-2 rounded-md mb-2 mt-4"
                            rows={3}
                            placeholder="Write your review here..."

                        />
                        {errors.text && (
                            <p className="text-red-500 text-sm">{errors.text.message}</p>
                        )}
                        <div className="flex justify-start items-center mb-4 mt-2">
                            <input type="file" accept="image/*" id="reviewImage" onChange={handleAddImage} className="hidden"/>
                            <label htmlFor="reviewImage" className="px-4 py-2 bg-gray-200 rounded-md cursor-pointer hover:bg-gray-300 text-gray-700 mr-2">Add image</label>
                            {reviewImages.length > 0 && (
                                <div className="relative w-12 h-12 overflow-hidden rounded-md">
                                    <Image src={reviewImages[0]} alt="Review image preview" fill style={{ objectFit: 'contain' }} />
                                </div>
                            )}
                        </div>
                        <button type="submit" disabled={isSubmitting}  className={cn("bg-primary text-white px-4 py-2 rounded disabled:bg-gray-400", isSubmitting ? "opacity-50 cursor-not-allowed" : "hover:bg-primary-dark transition-colors")}>
                            Submit Review
                        </button>

                    </form>
                    {/* Display submitted reviews below the form */}
                    {reviews.length > 0 && (
                        <div className="mt-4">
                            <h3 className="text-xl font-semibold mb-2">Submitted Reviews</h3>
                            {reviews.map((review, index) => (
                                <div key={index} className="border-b py-2">
                                    <div className="flex space-x-2">
                                        <StarRating rating={review.rating}  />
                                    </div>
                                    <p className="whitespace-pre-line">{review.text}</p>
                                    {review.images && review.images.length > 0 && (
                                        <div className="flex space-x-2 mt-2">
                                            {review.images.map((image, imageIndex) => (
                                                <div key={imageIndex} className="relative w-24 h-24 rounded-md overflow-hidden">
                                                    <Image src={image} alt="Review image" fill style={{ objectFit: 'contain' }} />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <p className="text-gray-500 text-xs mt-1">{review.createdAt.toISOString().slice(0,10)}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            {/* Trustpilot widget embed */}
            <div
                className="trustpilot-widget"
                data-locale="en-GB"
                data-template-id="xyz"
                data-businessunit-id="abc"
                data-style-height="150px"
                data-style-width="100%"
                data-theme="light"
            >
                {/* Trustpilot widget will render here */}
            </div>
            <Modal isOpen={isModalOpen} onClose={toggleModal} title="How Reviews Work">
                <p>
                    Our customer reviews are collected to provide you with valuable insights from other shoppers. They are designed to help you make informed purchasing decisions.
                    <br/>
                    <br/>
                    The percentage distribution is created by checking the amount of ratings in each category and calculating the percentage that the ratings contribute, in total.
                    We use the average rating to give a general indication of the products quality.
                </p>
            </Modal>
        </section>
    );
};