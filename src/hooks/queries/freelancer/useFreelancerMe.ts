"use client";

import { useQuery } from "@tanstack/react-query";
import { getFreelancerMe } from "@/api/freelancer/profile";
import { queryKeys } from "@/api/query-keys";

export function useFreelancerMe(token: string | null) {
  return useQuery({
    queryKey: queryKeys.freelancer.profile(),
    queryFn: () => getFreelancerMe(token!),
    enabled: Boolean(token),
    staleTime: 30_000,
  });
}
