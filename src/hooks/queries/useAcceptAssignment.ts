"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { acceptAssignment } from "@/api/assignments";
import { queryKeys } from "@/api/query-keys";

export function useAcceptAssignment(token: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string) => {
      if (!token) {
        throw new Error("Authentication required");
      }

      return acceptAssignment(jobId, token);
    },

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.freelancer.applications(),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.freelancer.profile(),
        }),
      ]);
    },
  });
}
