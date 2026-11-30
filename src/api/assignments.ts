import { apiCall } from "@/api";
import type { JobApplication } from "@/types/applications";
import type {
  AssignFreelancerRequest,
  AssignFreelancerResponse,
  AcceptAssignmentResponse,
} from "@/types/assignments";

export async function getJobApplications(
  jobId: string,
  token: string,
): Promise<JobApplication[]> {
  return apiCall<JobApplication[]>(
    `/jobs/${encodeURIComponent(jobId)}/applications`,
    {
      method: "GET",
      token,
    },
  );
}

export async function assignFreelancer(
  jobId: string,
  applicationId: string,
  token: string,
): Promise<AssignFreelancerResponse> {
  const body: AssignFreelancerRequest = {
    application_id: applicationId,
  };

  return apiCall<AssignFreelancerResponse>(
    `/jobs/${encodeURIComponent(jobId)}/assignments`,
    {
      method: "POST",
      token,
      body,
    },
  );
}

export async function acceptAssignment(
  jobId: string,
  token: string,
): Promise<AcceptAssignmentResponse> {
  return apiCall<AcceptAssignmentResponse>(
    `/jobs/${encodeURIComponent(jobId)}/assignment/accept`,
    {
      method: "POST",
      token,
    },
  );
}
