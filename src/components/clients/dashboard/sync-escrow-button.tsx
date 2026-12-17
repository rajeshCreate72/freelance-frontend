"use client";

import { useState } from "react";
import { apiCall } from "@/api";
import { clientQueryKeys } from "@/hooks/queries/useClient";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type VerifyFundingResponse = {
  job_id: string;
  funded: boolean;
  escrow_status: string;
};

export default function SyncEscrowButton({
  jobId,
  token,
}: {
  jobId: string;
  token: string | null;
}) {
  const queryClient = useQueryClient();
  const [isSyncing, setIsSyncing] = useState(false);

  async function syncFunding() {
    if (!token) {
      toast.error("Please log in again to sync escrow funding.");
      return;
    }

    setIsSyncing(true);
    try {
      const result = await apiCall<VerifyFundingResponse>(
        `/jobs/${jobId}/escrow/verify-funding`,
        { method: "POST", token },
      );
      await queryClient.invalidateQueries({ queryKey: clientQueryKeys.jobs });
      toast.success(
        result.funded
          ? `Escrow synced: ${result.escrow_status}`
          : "Escrow is not funded yet.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to sync escrow funding.",
      );
    } finally {
      setIsSyncing(false);
    }
  }

  return (
    <button
      type="button"
      onClick={syncFunding}
      disabled={isSyncing || !token}
      className="rounded-md border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isSyncing ? "Syncing..." : "Sync"}
    </button>
  );
}
