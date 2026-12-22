"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { applyToJob } from "@/api/freelancer/applications";

export function useApplyToJob(token: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string) => {
      if (!token) {
        throw new Error("Authentication required");
      }

      return applyToJob(jobId, token);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["freelancer", "applications"],
      });
    },
  });
}
