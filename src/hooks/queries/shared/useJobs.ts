"use client";

import { useQuery } from "@tanstack/react-query";
import { getJobs } from "@/api/shared/jobs";

export function useJobs() {
  return useQuery({
    queryKey: ["jobs"],
    queryFn: getJobs,
    staleTime: 30_000,
  });
}
