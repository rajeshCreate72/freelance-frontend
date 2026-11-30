"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { acceptAssignment } from "@/api/assignments";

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
      await queryClient.invalidateQueries({
        queryKey: ["freelancer"],
      });
    },
  });
}
