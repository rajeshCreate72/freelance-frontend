"use client";

import { useQuery } from "@tanstack/react-query";
import { getClientReviews } from "@/api/shared/reviews";

export function useClientReviews(clientId: string) {
  return useQuery({
    queryKey: ["reviews", "client", clientId],
    queryFn: () => getClientReviews(clientId),
    enabled: Boolean(clientId),
    staleTime: 30_000,
  });
}
