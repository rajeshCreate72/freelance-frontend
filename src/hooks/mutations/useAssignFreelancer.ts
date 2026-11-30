"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { assignFreelancer } from "@/api/assignments";

type AssignFreelancerVariables = {
  jobId: string;
  freelancerId: string;
};

export function useAssignFreelancer(token: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, freelancerId }: AssignFreelancerVariables) => {
      if (!token) {
        throw new Error("Authentication required.");
      }

      return assignFreelancer(jobId, freelancerId, token);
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
