import { apiCall } from "@/api";
import type { JobSubmission } from "@/types/freelancer/submissions";

export function submitJobSubmission(jobId: string, body: FormData, token: string) {
  return apiCall<JobSubmission>(`/jobs/${encodeURIComponent(jobId)}/submission`, {
    method: "POST",
    token,
    body,
  });
}
