"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createJob } from "@/api/client/jobs";
import type { CreateJobRequest } from "@/types/client/jobs";
import { clientQueryKeys } from "@/hooks/queries/client/useClient";

export function useCreateJob(token: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateJobRequest) =>
      createJob(token, data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: clientQueryKeys.jobs,
      });
    },
  });
}
