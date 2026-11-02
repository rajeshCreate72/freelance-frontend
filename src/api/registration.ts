import { apiCall } from ".";
import type {
  ClientRegister,
  FreelancerRegister,
  RegistrationResponse,
} from "@/types/registration";

export function registerClient(data: ClientRegister) {
  return apiCall<RegistrationResponse>("/clients", {
    method: "POST",
    body: data,
  });
}

export function registerFreelancer(data: FreelancerRegister) {
  return apiCall<RegistrationResponse>("/freelancers", {
    method: "POST",
    body: data,
  });
}
