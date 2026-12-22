// Matches POST /jobs.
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

export type CreateJobRequest = {
  title: string;
  description: string;
  budget_lamports: string;
};

export type CreateJobFormData = {
  title: string;
  description: string;
  amount: string;
};
