"use client";

import React, { useState } from "react";

export const ReviewSection = () => {
  const [review, setReview] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement review submission logic (e.g., API call)
    console.log("Review submitted:", review);
    setReview("");
  };

  return (
    <section className="my-8 border-t pt-6">
      <h2 className="text-2xl font-semibold mb-4">Customer Reviews</h2>
      <div className="mb-6">
        {/* Display list of reviews or a placeholder */}
        <p>No reviews yet. Be the first to review!</p>
        {/* New review submission form */}
        <form onSubmit={handleSubmit} className="mt-4">
          <textarea
            className="w-full border p-2 rounded-md mb-2"
            rows={4}
            placeholder="Write your review here..."
            value={review}
            onChange={(e) => setReview(e.target.value)}
          />
          <button type="submit" className="bg-primary text-white px-4 py-2 rounded">
            Submit Review
          </button>
        </form>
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
    </section>
  );
};
