"use client";

import { useQuery } from "@tanstack/react-query";
import { getFreelancerApplications } from "@/api/freelancer/applications";

export function useFreelancerApplications(token: string | null) {
  return useQuery({
    queryKey: ["freelancer", "applications"],
    queryFn: () => {
      if (!token) {
        throw new Error("Authentication required.");
      }

      return getFreelancerApplications(token);
    },
    enabled: Boolean(token),
    staleTime: 30_000,
  });
}
