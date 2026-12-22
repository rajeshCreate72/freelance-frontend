import { apiCall } from "@/api";
import type { ClientProfile } from "@/types/client/dashboard";
import type { Job } from "@/types/client/jobs";

export function getClientMe(token: string) {
  return apiCall<ClientProfile>("/clients/me", { token });
}

export function getMyJobs(token: string) {
  return apiCall<Job[]>("/clients/me/jobs", { token });
}
