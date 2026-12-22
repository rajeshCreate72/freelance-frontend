"use client";

import { useQuery } from "@tanstack/react-query";
import { getJob } from "@/api/shared/jobs";
import { queryKeys } from "@/api/query-keys";

export function useJob(id: string) {
  return useQuery({
    queryKey: queryKeys.jobs.detail(id),
    queryFn: () => getJob(id),
    enabled: Boolean(id),
  });
}
