import type { JobApplication } from "@/types/client/applications";
import type { CreateJobFormData } from "@/types/client/jobs";

export interface CreateJobFormProps {
  onSubmit: (data: CreateJobFormData) => Promise<void>;
  isPending: boolean;
}

export interface ClientJobDetailsProps {
  jobId: string;
}

export interface ApplicantCardProps {
  application: JobApplication;
  isAssigning: boolean;
  isAssigned: boolean;
  error: string | null;
  onAssign: () => void;
}

export interface JobApplicationsProps {
  jobId: string;
}

export interface ClientJobPageProps {
  params: Promise<{ id: string }>;
}

export interface JobApplicationsPageProps {
  params: Promise<{ id: string }>;
}
