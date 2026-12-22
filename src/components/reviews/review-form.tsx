"use client";

import { useState, type FormEvent } from "react";
import { useAuthToken } from "@/hooks/useAuthToken";
import { useCreateReview } from "@/hooks/mutations/shared/useCreateReview";
import type { ReviewFormProps } from "@/interfaces/shared/reviews";

export default function ReviewForm({ jobId }: ReviewFormProps) {
  const token = useAuthToken();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const reviewMutation = useCreateReview(token);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    reviewMutation.mutate(
      {
        jobId,
        body: {
          rating,
          comment: comment.trim(),
        },
      },
      {
        onSuccess: () => {
          setRating(5);
          setComment("");
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="block font-medium">Rating</label>

        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`Rate ${value} out of 5`}
              aria-pressed={rating === value}
              className={`rounded-md border px-3 py-2 ${
                rating === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="review-comment" className="block font-medium">
          Comment
        </label>

        <textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={2000}
          rows={4}
          placeholder="Share your experience..."
          className="w-full rounded-md border border-input bg-background p-3"
        />

        <p className="text-sm text-muted-foreground">
          {comment.length}/2000 characters
        </p>
      </div>

      {reviewMutation.isError && (
        <p className="text-sm text-destructive">
          {reviewMutation.error.message}
        </p>
      )}

      {reviewMutation.isSuccess && (
        <p className="text-sm text-green-600">Review submitted successfully.</p>
      )}

      <button
        type="submit"
        disabled={!token || reviewMutation.isPending}
        className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
      >
        {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
