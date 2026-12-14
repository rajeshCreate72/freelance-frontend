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
  assignment_status?: "Assigned" | "Accepted" | null;
  solana_job_id?: string;
  budget_lamports?: string;
  funded?: boolean;
  freelancer_wallet_address?: string | null;
  created_at?: string;
};

// Matches POST /jobs.
export type CreateJobRequest = {
  title: string;
  description: string;
  budget_lamports: string;
};
