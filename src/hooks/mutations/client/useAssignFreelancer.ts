"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { assignFreelancer } from "@/api/client/assignments";

type AssignFreelancerVariables = {
  jobId: string;
  applicationId: string;
};

export function useAssignFreelancer(token: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, applicationId }: AssignFreelancerVariables) => {
      if (!token) {
        throw new Error("Authentication required.");
      }

      return assignFreelancer(jobId, applicationId, token);
    },

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["client", "job-applications", variables.jobId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["client", "jobs"],
        }),
      ]);
    },
  });
}
