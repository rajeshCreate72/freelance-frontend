export type JobApplication = {
  id: string;
  job_id: string;
  freelancer_id: string;
  freelancer_username: string;
  created_at: string;
  assignment_status?: "Assigned" | "Accepted" | null;
};
