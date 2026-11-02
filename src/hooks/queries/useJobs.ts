"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/api/query-keys";
import { getJobs } from "@/api/jobs";

export function useJobs() {
  return useQuery({
    queryKey: queryKeys.jobs.list(),
    queryFn: getJobs,
  });
}
