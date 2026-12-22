import type { Job } from "@/types/client/jobs";
import type { EscrowStatusRead } from "@/lib/solana/escrow";

export interface SyncEscrowButtonProps {
  jobId: string;
  token: string | null;
}

export interface FundEscrowButtonProps {
  job: Job;
  token: string | null;
  escrowState: EscrowStatusRead | undefined;
}

export interface EscrowStateLabelProps {
  state: EscrowStatusRead | undefined;
}
