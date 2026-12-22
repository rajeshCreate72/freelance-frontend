import { apiCall } from "@/api";
import type { FreelancerRegister } from "@/types/freelancer/registration";
import type { RegistrationResponse } from "@/types/shared/registration";

export function registerFreelancer(data: FreelancerRegister) {
  return apiCall<RegistrationResponse>("/freelancers", { method: "POST", body: data });
}
