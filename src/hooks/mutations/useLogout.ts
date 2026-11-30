"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { notifyAuthChanged } from "@/hooks/useAuthToken";

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();


  return useMutation({
    mutationFn: async () => {
      // Remove all locally stored login data.
      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
      localStorage.removeItem("role");

      // Update components in this tab and other open tabs.
      notifyAuthChanged();

      // Cancel running requests and remove cached account data.
      await queryClient.cancelQueries();
      queryClient.clear();
    },

    onSuccess: () => {
      router.replace("/login");
    },
  });
}
