export type AssignmentStatus = "Assigned" | "Accepted";

export type Assignment = {
  job_id: string;
  freelancer_id: string;
  status: AssignmentStatus;
  updated_at: string;
};

export type AssignFreelancerRequest = {
  application_id: string;
};

export type AssignFreelancerResponse = Assignment;

export type AcceptAssignmentResponse = Assignment;
