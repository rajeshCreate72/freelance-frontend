"use client";

import { useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { toast } from "sonner";
import { useEscrowAction } from "@/hooks/mutations/shared/useEscrowAction";
import type { EscrowActionButtonProps } from "@/interfaces/shared/escrow";
import type { EscrowAction } from "@/types/shared/escrow";
import { decodeEscrowState, deriveEscrowAddress } from "@/lib/solana/escrow";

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
  const { connection } = useConnection();
  const { connected, publicKey } = useWallet();
  const mutation = useEscrowAction(token);
  const [error, setError] = useState<string | null>(null);
  const [eligible, setEligible] = useState(false);

  useEffect(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let subscriptionId: number | undefined;

    const checkEligibility = async () => {
      if (!connected || !publicKey) {
        if (active) setEligible(false);
        return;
      }

      try {
        const isClientAction = action === "release_funds" || action === "cancel_and_refund";
        const client = clientWalletAddress
          ? new PublicKey(clientWalletAddress)
          : isClientAction
            ? publicKey
            : null;
        if (!client) {
          if (active) setEligible(false);
          return;
        }

        const address = deriveEscrowAddress(client, solanaJobId);
        const account = await connection.getAccountInfo(address, "confirmed");
        if (!active || !account) {
          if (active) setEligible(false);
          return;
        }
        const state = decodeEscrowState(account, client, solanaJobId);
        if (!state.freelancer.equals(new PublicKey(freelancerWalletAddress))) {
          if (active) setEligible(false);
          return;
        }
        const requiredWallet = isClientAction ? client : state.freelancer;
        if (!publicKey.equals(requiredWallet)) {
          if (active) setEligible(false);
          return;
        }

        let targetTime: bigint | null = null;
        let mustBeBeforeTarget = false;
        let allowAtTarget = true;
        if (action === "release_funds") {
          if (active) setEligible(state.status === "Completed");
        } else if (action === "complete_job") {
          if (state.status === "Accepted") {
            targetTime = state.deadline + state.gracePeriod;
            mustBeBeforeTarget = true;
          }
        } else if (action === "claim_after_deadline") {
          if (state.status === "Completed") {
            targetTime = state.completedAt + state.reviewWindow + state.gracePeriod;
          }
        } else if (action === "cancel_and_refund") {
          if (state.status === "Funded" || state.status === "Accepted") {
            targetTime = state.deadline + state.gracePeriod;
            allowAtTarget = false;
          }
        }

        if (targetTime !== null) {
          const slot = await connection.getSlot("confirmed");
          const chainTime = await connection.getBlockTime(slot);
          if (chainTime === null) {
            if (active) timeout = setTimeout(checkEligibility, 15_000);
            return;
          }
          const isEligible = mustBeBeforeTarget
            ? BigInt(chainTime) <= targetTime
            : allowAtTarget
              ? BigInt(chainTime) >= targetTime
              : BigInt(chainTime) > targetTime;
          if (active) setEligible(isEligible);
          if (!isEligible && !mustBeBeforeTarget && active) {
            const remainingMs = Number(targetTime - BigInt(chainTime)) * 1000;
            timeout = setTimeout(checkEligibility, Math.max(1000, Math.min(remainingMs, 60_000)));
          }
        } else if (action !== "release_funds") {
          if (active) setEligible(false);
        }
      } catch {
        if (active) setEligible(false);
      }
    };

    void checkEligibility();
    if (connected && publicKey) {
      try {
        const isClientAction = action === "release_funds" || action === "cancel_and_refund";
        const client = clientWalletAddress
          ? new PublicKey(clientWalletAddress)
          : isClientAction
            ? publicKey
            : null;
        if (client) {
          const address = deriveEscrowAddress(client, solanaJobId);
          subscriptionId = connection.onAccountChange(address, () => void checkEligibility(), "confirmed");
        }
      } catch {
        // Invalid wallet or RPC values keep this action hidden.
      }
    }

    return () => {
      active = false;
      if (timeout) clearTimeout(timeout);
      if (subscriptionId !== undefined) void connection.removeAccountChangeListener(subscriptionId);
    };
  }, [action, clientWalletAddress, connected, connection, freelancerWalletAddress, publicKey, solanaJobId]);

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

  if (!eligible) return null;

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
