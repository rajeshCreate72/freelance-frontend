import { apiCall } from "@/api";
import type { JobApplication } from "@/types/client/applications";
import type { AssignFreelancerRequest, AssignFreelancerResponse } from "@/types/client/assignments";

export function getJobApplications(jobId: string, token: string) {
  return apiCall<JobApplication[]>(`/jobs/${encodeURIComponent(jobId)}/applications`, { token });
}

export function assignFreelancer(jobId: string, applicationId: string, token: string) {
  const body: AssignFreelancerRequest = { application_id: applicationId };
  return apiCall<AssignFreelancerResponse>(`/jobs/${encodeURIComponent(jobId)}/assignments`, {
    method: "POST",
    token,
    body,
  });
}
