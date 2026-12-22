"use client";

import { useClientReviews } from "@/hooks/queries/shared/useClientReviews";
import ReviewCard from "./review-card";
import type { ClientReviewsProps } from "@/interfaces/shared/reviews";

export default function ClientReviews({ clientId }: ClientReviewsProps) {
  const {
    data: reviews,
    isPending,
    isError,
    error,
    refetch,
  } = useClientReviews(clientId);

  if (isPending) {
    return <p>Loading reviews...</p>;
  }

  if (isError) {
    return (
      <div>
        <p>Failed to load reviews: {error.message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  if (!reviews?.length) {
    return <p>No reviews yet.</p>;
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Reviews ({reviews.length})</h2>

      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} />
      ))}
    </section>
  );
}
