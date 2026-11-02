import { apiCall } from "@/api";
import type { Job } from "@/types/jobs";

export async function getJobs(): Promise<Job[]> {
  return apiCall<Job[]>("/jobs", {
    method: "GET",
  });
}
