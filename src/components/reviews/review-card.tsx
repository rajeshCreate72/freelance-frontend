import type { ReviewListItem } from "@/types/reviews";

interface ReviewCardProps {
  review: ReviewListItem;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  return (
    <article className="space-y-3 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-medium">{review.reviewer_username}</h3>

          <p className="text-sm text-muted-foreground capitalize">
            {review.reviewer_role}
          </p>
        </div>

        <div className="font-medium" aria-label={`${review.rating} out of 5`}>
          {"★".repeat(review.rating)}
          {"☆".repeat(5 - review.rating)}
        </div>
      </div>

      {review.comment && <p className="text-sm">{review.comment}</p>}

      <p className="text-xs text-muted-foreground">
        {new Date(review.created_at).toLocaleDateString()}
      </p>
    </article>
  );
}
    