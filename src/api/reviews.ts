import { apiCall } from "@/api";
import type {
  CreateReviewRequest,
  CreateReviewResponse,
  ReviewsResponse,
} from "@/types/reviews";

export async function createReview(
  jobId: string,
  body: CreateReviewRequest,
  token: string,
): Promise<CreateReviewResponse> {
  return apiCall<CreateReviewResponse>(
    `/jobs/${encodeURIComponent(jobId)}/reviews`,
    {
      method: "POST",
      token,
      body,
    },
  );
}

export async function getFreelancerReviews(
  freelancerId: string,
): Promise<ReviewsResponse> {
  return apiCall<ReviewsResponse>(
    `/freelancers/${encodeURIComponent(freelancerId)}/reviews`,
  );
}

export async function getClientReviews(
  clientId: string,
): Promise<ReviewsResponse> {
  return apiCall<ReviewsResponse>(
    `/clients/${encodeURIComponent(clientId)}/reviews`,
  );
}
