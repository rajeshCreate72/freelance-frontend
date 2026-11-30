"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createJob } from "@/api/client";
import type { CreateJobRequest } from "@/types/client";
import { clientQueryKeys } from "@/hooks/queries/useClient";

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
