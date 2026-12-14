export type Application = {
  id: string;
  job_id: string;
  freelancer_id: string;
  created_at: string;
};

export type JobApplication = {
  id: string;
  job_id: string;
  freelancer_id: string;
  freelancer_username: string;
  created_at: string;
  assignment_status?: "Assigned" | "Accepted" | null;
};

export type FreelancerApplication = {
  id: string;
  job_id: string;
  job_title: string;
  description: string;
  applied_at: string;
  assigned_ty?: boolean;
  assignment_status?: "Assigned" | "Accepted" | null;
  funded?: boolean;
};

export type ApplyToJobResponse = Application;

export type FreelancerApplicationsResponse = FreelancerApplication[];
