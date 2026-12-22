export type JobSubmission = {
  id: string;
  job_id: string;
  freelancer_id: string;
  submission_text: string;
  deliverable_url?: string;
  storage_path?: string;
  file_name?: string;
  content_type?: string;
  file_size_bytes?: number;
  submitted_at: string;
};
