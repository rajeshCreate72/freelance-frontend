import { apiCall } from "@/api";

export type VerifyFundingResponse = {
  job_id: string;
  funded: boolean;
  escrow_status: string;
};

export function verifyJobEscrowFunding(jobId: string, token: string) {
  return apiCall<VerifyFundingResponse>(`/jobs/${encodeURIComponent(jobId)}/escrow/verify-funding`, {
    method: "POST",
    token,
  });
}
