import { apiCall } from "@/api";
import type { CreateReviewRequest, CreateReviewResponse, ReviewsResponse } from "@/types/shared/reviews";

export function createReview(jobId: string, body: CreateReviewRequest, token: string) {
  return apiCall<CreateReviewResponse>(`/jobs/${encodeURIComponent(jobId)}/reviews`, {
    method: "POST",
    token,
    body,
  });
}

export function getFreelancerReviews(freelancerId: string) {
  return apiCall<ReviewsResponse>(`/freelancers/${encodeURIComponent(freelancerId)}/reviews`);
}

export function getClientReviews(clientId: string) {
  return apiCall<ReviewsResponse>(`/clients/${encodeURIComponent(clientId)}/reviews`);
}
