"use client";

import { useQuery } from "@tanstack/react-query";
import { getJobApplications } from "@/api/client/assignments";

export function useJobApplications(jobId: string, token: string | null) {
  return useQuery({
    queryKey: ["client", "job-applications", jobId],
    queryFn: () => {
      if (!token) {
        throw new Error("Authentication required.");
      }

      return getJobApplications(jobId, token);
    },
    enabled: Boolean(jobId && token),
    staleTime: 30_000,
  });
}
