import { apiCall } from "@/api";
import type { CreateJobRequest } from "@/types/client/jobs";
import type { Job } from "@/types/client/jobs";

export function createJob(token: string, data: CreateJobRequest) {
  return apiCall<Job>("/jobs", { method: "POST", token, body: data });
}
