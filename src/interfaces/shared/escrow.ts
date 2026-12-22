import type { EscrowAction } from "@/types/shared/escrow";

export interface EscrowActionButtonProps {
  action: EscrowAction;
  jobId: string;
  solanaJobId: string;
  freelancerWalletAddress: string;
  clientWalletAddress?: string | null;
  token: string | null;
}
