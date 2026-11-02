import type { ClientProfile, CreateJobRequest, Job } from "@/types/client";
import { apiCall } from ".";

export function getClientMe(token: string) {
  return apiCall<ClientProfile>("/clients/me", { token });
}

export function getMyJobs(token: string) {
  return apiCall<Job[]>("/clients/me/jobs", { token });
}

export function createJob(token: string, data: CreateJobRequest) {
  return apiCall<{ message: string }>("/jobs", {
    method: "POST",
    token,
    body: data,
  });
}
