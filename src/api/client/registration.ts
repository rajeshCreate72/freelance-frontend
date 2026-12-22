import { apiCall } from "@/api";
import type { ClientRegister } from "@/types/client/registration";
import type { RegistrationResponse } from "@/types/shared/registration";

export function registerClient(data: ClientRegister) {
  return apiCall<RegistrationResponse>("/clients", { method: "POST", body: data });
}
