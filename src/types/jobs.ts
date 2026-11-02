export type Job = {
  id: string;
  title: string;
  description: string;
  budget: number;
  created_at?: string;
};

export type JobsPageState = {
  jobs: Array<Job>;
  isLoading: boolean;
  error: string | null;
};
