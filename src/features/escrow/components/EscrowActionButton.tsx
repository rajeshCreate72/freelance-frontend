"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useEscrowAction } from "@/hooks/mutations/shared/useEscrowAction";
import type { EscrowActionButtonProps } from "@/interfaces/shared/escrow";
import type { EscrowAction } from "@/types/shared/escrow";

const LABELS: Record<EscrowAction, string> = {
  complete_job: "Mark work complete",
  release_funds: "Release funds",
  claim_after_deadline: "Claim funds",
  cancel_and_refund: "Cancel and refund",
};

export default function EscrowActionButton({
  action,
  jobId,
  solanaJobId,
  freelancerWalletAddress,
  clientWalletAddress,
  token,
}: EscrowActionButtonProps) {
  const mutation = useEscrowAction(token);
  const [error, setError] = useState<string | null>(null);

  async function runAction() {
    setError(null);
    try {
      const result = await mutation.mutateAsync({
        action,
        jobId,
        solanaJobId,
        clientWalletAddress,
        freelancerWalletAddress,
      });
      toast.success(`Escrow updated: ${result.escrow_status}`);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Escrow action failed.";
      setError(message);
      toast.error(message);
    }
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={runAction}
        disabled={!token || mutation.isPending}
        className="rounded-md border px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
      >
        {mutation.isPending ? "Confirming on Solana..." : LABELS[action]}
      </button>
      {error && <p className="max-w-sm text-xs text-destructive">{error}</p>}
    </div>
  );
}
