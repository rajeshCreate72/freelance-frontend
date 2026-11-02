import { apiCall } from "./index"
import type { LoginRequest, LoginResponse } from "@/types/auth";

export function LoginAPI(data: LoginRequest) {
  return apiCall<LoginResponse>("/login", {
    method: "POST",
    body: data
  });
}
