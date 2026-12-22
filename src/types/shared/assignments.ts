export type AssignmentStatus = "Assigned" | "Accepted";

export type Assignment = {
  job_id: string;
  freelancer_id: string;
  status: AssignmentStatus;
  updated_at: string;
};
