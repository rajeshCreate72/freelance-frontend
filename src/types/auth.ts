export type UserRole = "client" | "freelancer";

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: "Bearer";
  expires_in: number;
  refresh_token: string;
  role: string;
};

export type AuthAPIState = {
  response: LoginResponse | null;
  isLoading: boolean;
  error: string | null;
};

export type RefreshAuthRequest = {
  refresh_token: string;
};

export type RefreshAuthResponse = {
  access_token: string;
  refresh_token: string;
  role: string;
};
