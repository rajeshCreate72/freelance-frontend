import { apiCall } from "@/api";
import type { FreelancerProfile } from "@/types/freelancer/profile";

export function getFreelancerMe(token: string) {
  return apiCall<FreelancerProfile>("/freelancer/me", { token });
}
