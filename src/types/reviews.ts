export type Review = {
  id: string;
  job_id: string;
  reviewer_role: "client" | "freelancer";
  rating: number;
  comment: string;
  created_at: string;
};

export type ReviewListItem = {
  id: string;
  job_id: string;
  reviewer_id: string;
  reviewer_role: "client" | "freelancer";
  reviewer_username: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type CreateReviewRequest = {
  rating: number;
  comment: string;
};

export type CreateReviewResponse = Review;

export type ReviewsResponse = ReviewListItem[];
