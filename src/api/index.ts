import type { RefreshAuthRequest, RefreshAuthResponse } from "@/types/shared/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  token?: string;
};

export async function apiCall<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = new Headers();

  // The browser must set the multipart boundary for FormData requests.
  if (!isFormData) {
    headers.set("Content-Type", "application/json");
  }

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const requestOptions: RequestInit = {
    method: options.method ?? "GET",
    headers,
    body: isFormData
      ? (options.body as FormData)
      : options.body
        ? JSON.stringify(options.body)
        : undefined,
  };

  const response = await fetch(`${API_URL}${path}`, requestOptions);

  // Handle forbidden access
  if (response.status === 403) {
    window.location.href = "/403";
    throw new Error("Forbidden");
  }

  // Handle expired access token
  if (response.status === 401 && options.token) {
    const refreshed = await refreshAuth();

    headers.set("Authorization", `Bearer ${refreshed.access_token}`);

    const retryResponse = await fetch(`${API_URL}${path}`, requestOptions);

    // Handle forbidden after retry
    if (retryResponse.status === 403) {
      window.location.href = "/403";
      throw new Error("Forbidden");
    }

    const retryData = await retryResponse.text();

    if (!retryResponse.ok) {
      throw new Error(retryData || `Request failed: ${path}`);
    }

    return JSON.parse(retryData) as T;
  }

  const data = await response.text();

  if (!response.ok) {
    throw new Error(data || `Request failed: ${path}`);
  }

  return JSON.parse(data) as T;
}

export async function refreshAuth(): Promise<RefreshAuthResponse> {
  const refreshToken = localStorage.getItem("refresh");

  if (!refreshToken) {
    throw new Error("No refresh token found.");
  }

  const body: RefreshAuthRequest = {
    refresh_token: refreshToken,
  };

  const response = await fetch(`${API_URL}/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.text();

  localStorage.removeItem("token");
  // localStorage.removeItem("refresh");

  if (!response.ok) {
    throw new Error(data || "Unable to refresh your session.");
  }

  const refreshed = JSON.parse(data) as RefreshAuthResponse;

  localStorage.setItem("token", refreshed.access_token);
  localStorage.setItem("refresh", refreshed.refresh_token);
  localStorage.setItem("role", refreshed.role);

  return refreshed;
}
