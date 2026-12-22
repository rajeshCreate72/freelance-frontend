"use client";

import { useMutation } from "@tanstack/react-query";

import { LoginAPI } from "@/api/shared/auth";
import { registerClient } from "@/api/client/registration";
import { registerFreelancer } from "@/api/freelancer/registration";
import { notifyAuthChanged } from "@/hooks/useAuthToken";

export function useLoginMutation() {
  return useMutation({
    mutationFn: async (data: Parameters<typeof LoginAPI>[0]) => {
      const result = await LoginAPI(data);

      // Preserve the exact token mapping from auth-slice.ts.
      // Keep localStorage keys: "token" and "refresh".
      localStorage.setItem("token", result.access_token);
      localStorage.setItem("refresh", result.refresh_token);
      localStorage.setItem("role", result.role)
      notifyAuthChanged();

      return result;
    },
  });
}

export function useRegisterClientMutation() {
  return useMutation({
    mutationFn: (data: Parameters<typeof registerClient>[0]) =>
      registerClient(data),
  });
}

export function useRegisterFreelancerMutation() {
  return useMutation({
    mutationFn: (data: Parameters<typeof registerFreelancer>[0]) =>
      registerFreelancer(data),
  });
}
