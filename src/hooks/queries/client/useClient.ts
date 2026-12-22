"use client";

import { useQuery } from "@tanstack/react-query";
import { getClientMe, getMyJobs } from "@/api/client/dashboard";

export const clientQueryKeys = {
  profile: ["client", "profile"] as const,
  jobs: ["client", "jobs"] as const,
};

export function useClientProfile(token: string | null) {
  return useQuery({
    queryKey: clientQueryKeys.profile,
    queryFn: () => getClientMe(token!),
    enabled: Boolean(token),
  });
}

export function useClientJobs(token: string | null) {
  return useQuery({
    queryKey: clientQueryKeys.jobs,
    queryFn: () => getMyJobs(token!),
    enabled: Boolean(token),
  });
}
