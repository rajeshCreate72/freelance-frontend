import { apiCall } from "@/api";
import type { ApplyToJobResponse, FreelancerApplicationsResponse } from "@/types/freelancer/applications";

export function getFreelancerApplications(token: string) {
  return apiCall<FreelancerApplicationsResponse>("/freelancers/me/applications", { token });
}

export function applyToJob(jobId: string, token: string) {
  return apiCall<ApplyToJobResponse>(`/jobs/${encodeURIComponent(jobId)}/applications`, {
    method: "POST",
    token,
  });
}
