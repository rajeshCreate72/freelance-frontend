"use client";

import { useQuery } from "@tanstack/react-query";
import { getFreelancerReviews } from "@/api/shared/reviews";

export function useFreelancerReviews(freelancerId: string) {
  return useQuery({
    queryKey: ["reviews", "freelancer", freelancerId],
    queryFn: () => getFreelancerReviews(freelancerId),
    enabled: Boolean(freelancerId),
    staleTime: 30_000,
  });
}
