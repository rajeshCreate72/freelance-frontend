import { apiCall } from "@/api";
import type { FreelancerApplicationsResponse } from "@/types/applications";
import type { FreelancerProfile } from "@/types/freelancer";

export async function getFreelancerMe(
  token: string,
): Promise<FreelancerProfile> {
  return apiCall<FreelancerProfile>("/freelancer/me", {
    method: "GET",
    token,
  });
}

export async function getFreelancerApplications(
  token: string,
): Promise<FreelancerApplicationsResponse> {
  return apiCall<FreelancerApplicationsResponse>(
    "/freelancers/me/applications",
    {
      method: "GET",
      token,
    },
  );
}
