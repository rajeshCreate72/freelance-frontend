import { apiCall } from "@/api";
import type { ApplyToJobResponse } from "@/types/applications";

export async function applyToJob(
  jobId: string,
  token: string,
): Promise<ApplyToJobResponse> {
  return apiCall<ApplyToJobResponse>(
    `/jobs/${encodeURIComponent(jobId)}/applications`,
    {
      method: "POST",
      token,
    },
  );
}
