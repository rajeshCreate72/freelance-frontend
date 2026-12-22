import { apiCall } from "@/api";
import type { AcceptAssignmentResponse } from "@/types/freelancer/assignments";

export function acceptAssignment(jobId: string, token: string) {
  return apiCall<AcceptAssignmentResponse>(`/jobs/${encodeURIComponent(jobId)}/assignment/accept`, {
    method: "POST",
    token,
  });
}
