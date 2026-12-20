import { apiCall } from "@/api";
import type { JobSubmission } from "@/types/submissions";

export function submitJobSubmission(
  jobId: string,
  body: FormData,
  token: string,
): Promise<JobSubmission> {
  return apiCall<JobSubmission>(
    `/jobs/${encodeURIComponent(jobId)}/submission`,
    {
      method: "POST",
      token,
      body,
    },
  );
}
