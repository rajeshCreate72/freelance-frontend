export type Job = {
  id: string;
  client_id: string;
  title: string;
  description: string;
  created_at: string;
};

export type JobsPageState = {
  jobs: Job[];
  isLoading: boolean;
  error: string | null;
};
