"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { submitJobSubmission } from "@/api/freelancer/submissions";
import { queryKeys } from "@/api/query-keys";

type CreateJobSubmissionVariables = {
  jobId: string;
  body: FormData;
};

export function useCreateJobSubmission(token: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, body }: CreateJobSubmissionVariables) => {
      if (!token) {
        throw new Error("Authentication required");
      }

      return submitJobSubmission(jobId, body, token);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.freelancer.applications(),
      });
    },
  });
}
