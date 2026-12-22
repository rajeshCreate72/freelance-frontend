import { apiCall } from "@/api";
import type { Job } from "@/types/shared/jobs";

export function getJobs() {
  return apiCall<Job[]>("/jobs");
}

export function getJob(id: string) {
  return apiCall<Job>(`/jobs/${encodeURIComponent(id)}`);
}
