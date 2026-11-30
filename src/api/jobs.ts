import { apiCall } from "@/api";
import type { Job } from "@/types/jobs";

export async function getJobs(): Promise<Job[]> {
  return apiCall<Job[]>("/jobs", {
    method: "GET",
  });
}

export async function getJob(id: string): Promise<Job> {
  return apiCall<Job>(`/jobs/${encodeURIComponent(id)}`, {
    method: "GET",
  });
}
