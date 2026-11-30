"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createReview } from "@/api/reviews";
import type { CreateReviewRequest } from "@/types/reviews";

type CreateReviewVariables = {
  jobId: string;
  body: CreateReviewRequest;
};

export function useCreateReview(token: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ jobId, body }: CreateReviewVariables) => {
      if (!token) {
        throw new Error("Authentication required");
      }

      return createReview(jobId, body, token);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["reviews"],
      });
    },
  });
}
