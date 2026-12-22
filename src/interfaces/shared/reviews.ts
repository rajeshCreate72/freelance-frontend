import type { ReviewListItem } from "@/types/shared/reviews";

export interface ClientReviewsProps {
  clientId: string;
}

export interface FreelancerReviewsProps {
  freelancerId: string;
}

export interface ReviewCardProps {
  review: ReviewListItem;
}

export interface ReviewFormProps {
  jobId: string;
}
