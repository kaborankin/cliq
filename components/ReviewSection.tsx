"use client";

import React, { useState, useCallback } from "react";
import { Modal } from "@/components/ui/modal";
import SignInModal from './SignInModal';
import { useSession, signOut } from 'next-auth/react';
import useReviews from './useReviews';
import ReviewForm from './ReviewForm';
import ReviewList from './ReviewList';
import RatingDistribution from './RatingDistribution';
import SignInPrompt from "./SignInPrompt";
import { useToast } from "@/components/ui/use-toast";

interface ReviewSectionProps {
    productId: number;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ productId }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
    const [showSignedOutMessage, setShowSignedOutMessage] = useState(false);

    const { data: session } = useSession();
    const { reviews, loading, error, addReview, refreshReviews } = useReviews(productId);
    const { toast } = useToast();

    const toggleModal = () => setIsModalOpen(!isModalOpen);
    const toggleSignInModal = () => setIsSignInModalOpen(!isSignInModalOpen);

    const handleSubmitReview = useCallback(async (data: { rating: number, text: string }) => {
        try {
            const response = await fetch(`/api/reviews`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...data, productId: productId, email: session?.user?.email }),
            });

            if (response.ok) {
                const newReview = await response.json();
                addReview(newReview);
                refreshReviews();
                toast({ title: "Review Submitted!", description: "Your review has been submitted successfully!" });

                setShowSignedOutMessage(true);
                setTimeout(() => {
                    signOut({ redirect: false });
                    setShowSignedOutMessage(false);
                }, 2000);

            } else {
                toast({ title: "Error submitting review", description: "Failed to submit. Please try again." });
            }
        } catch (err) {
            console.error("Submission error:", err);
            toast({ title: "Submission error", description: "An unexpected error occurred." });
        }
    }, [productId, session?.user?.email, addReview, toast, refreshReviews]);

    return (
        <>
            <section className="my-8 border-t pt-6">
                <h2 className="text-2xl font-semibold mb-4">Customer Reviews</h2>
                <div className="flex flex-col md:flex-row items-start mb-6">
                    <div className="mr-6 w-full md:w-1/2">
                        {loading && <p>Loading reviews...</p>}
                        {error && <p className="text-red-500">{error}</p>}

                        {!loading && !error && (
                            <>
                                <RatingDistribution reviews={reviews} />
                                <button onClick={toggleModal} className="mt-2 text-sm text-blue-500">How customer reviews and ratings work</button>
                            </>
                        )}
                    </div>

                    {/* Modified Right Side Layout */}
                    <div className="w-full md:w-1/2 mt-4 md:mt-0 flex flex-col items-end">
                        {/* Conditionally render the sign-in prompt */}
                        {!session && (
                            <SignInPrompt toggleSignInModal={toggleSignInModal} />
                        )}

                        {/* Always render the ReviewForm, but enable/disable based on session */}
                        <ReviewForm onSubmit={handleSubmitReview} disabled={!session} />
                                               
                        {/* Submitted Reviews - Render below ReviewForm on the right side */}
                        <div className="w-3/4 mt-4">
                            <ReviewList reviews={reviews} />
                        </div>

                        {/* Message after submission and sign-out */}
                        {showSignedOutMessage && (
                            <p className="mt-2 text-green-500">Review submitted! You have been signed out.</p>
                        )}
                    </div>

                    <Modal isOpen={isModalOpen} onClose={toggleModal} title="How Reviews Work">
                        {/* Modal content - replace this comment with actual content if needed */}
                           <p>This modal explains how customer reviews and ratings work.</p>
                    </Modal>
                    <Modal isOpen={isSignInModalOpen} onClose={toggleSignInModal} title="Sign In">
                         <SignInModal />
                    </Modal>
                </div>
            </section>
        </>
    );
};

export default ReviewSection;