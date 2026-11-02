export type ClientProfile = {
  id: string;
  username: string;
  email: string;
};

export type Job = {
  id: string;
  title: string;
  description: string;
  status?: string;
  created_at?: string;
};

export type CreateJobRequest = {
  title: string;
  description: string;
};
