import { apiCall } from "@/api";

export type SyncEscrowStateResponse = {
  job_id: string;
  escrow_address: string;
  funded: boolean;
  funded_amount_lamports: string;
  escrow_status: string;
};

export function syncEscrowState(jobId: string, token: string) {
  return apiCall<SyncEscrowStateResponse>(`/jobs/${encodeURIComponent(jobId)}/escrow/sync`, {
    method: "POST",
    token,
  });
}
