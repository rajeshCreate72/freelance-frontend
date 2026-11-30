export type ClientProfile = {
  id: string;
  username: string;
  email: string;
};

export type Job = {
  id: string;
  client_id?: string;
  title: string;
  description: string;
  status?: string;
  created_at?: string;
};

// Matches POST /jobs. Budget is not accepted or persisted by the current API.
export type CreateJobRequest = {
  title: string;
  description: string;
  budget_lamports: string;
};
