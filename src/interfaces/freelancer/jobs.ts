import type { FreelancerApplication } from "@/types/freelancer/applications";
import type { Job } from "@/types/shared/jobs";

export interface ApplicationCardProps {
  application: FreelancerApplication;
  isAccepting: boolean;
  isAccepted: boolean;
  acceptError: string | null;
  onAccept: () => void;
}

export interface JobCardProps {
  job: Job;
  hasApplied: boolean;
  canApply: boolean;
  isApplying: boolean;
  applyError: string | null;
  onApply: () => void;
}

export interface JobSubmissionFormProps {
  jobId: string;
  solanaJobId: string;
  clientWalletAddress: string;
  freelancerWalletAddress: string;
}
