import { apiCall } from "@/api";
import type { LoginRequest, LoginResponse } from "@/types/shared/auth";

export function LoginAPI(data: LoginRequest) {
  return apiCall<LoginResponse>("/login", { method: "POST", body: data });
}
