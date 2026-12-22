"use client";

import { useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  decodeEscrowState,
  deriveEscrowAddress,
  type EscrowStatusRead,
} from "@/lib/solana/escrow";
import type { Job } from "@/types/client/jobs";

export function useEscrowStatuses(jobs: readonly Job[]) {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [statuses, setStatuses] = useState<Record<string, EscrowStatusRead>>({});

  useEffect(() => {
    const assignedJobs = jobs.filter((job) => Boolean(job.assignment_status));
    if (assignedJobs.length === 0) {
      setStatuses({});
      return;
    }

    if (!publicKey) {
      setStatuses(
        Object.fromEntries(
          assignedJobs.map((job) => [job.id, { kind: "wallet-disconnected" }]),
        ),
      );
      return;
    }

    let active = true;
    const subscriptionIds: number[] = [];
    const latestSlots = new Map<string, number>();

    setStatuses(
      Object.fromEntries(
        assignedJobs.map((job) => [job.id, { kind: "loading" }]),
      ),
    );

    for (const job of assignedJobs) {
      if (!job.solana_job_id) {
        setStatuses((current) => ({
          ...current,
          [job.id]: { kind: "error", message: "Solana job ID is missing" },
        }));
        continue;
      }

      try {
        const address = deriveEscrowAddress(publicKey, job.solana_job_id);
        const updateFromAccount = (
          account: Parameters<typeof decodeEscrowState>[0] | null,
          slot?: number,
        ) => {
          if (!active) return;
          if (slot !== undefined && slot < (latestSlots.get(job.id) ?? 0)) return;
          if (slot !== undefined) latestSlots.set(job.id, slot);

          if (!account) {
            setStatuses((current) => ({
              ...current,
              [job.id]: { kind: "uninitialized" },
            }));
            return;
          }

          try {
            const state = decodeEscrowState(
              account,
              publicKey,
              job.solana_job_id!,
            );
            setStatuses((current) => ({
              ...current,
              [job.id]: {
                kind: "ready",
                status: state.status,
                address: address.toBase58(),
                state,
              },
            }));
          } catch (error) {
            setStatuses((current) => ({
              ...current,
              [job.id]: {
                kind: "error",
                message:
                  error instanceof Error
                    ? error.message
                    : "Unable to read escrow account",
              },
            }));
          }
        };

        const subscriptionId = connection.onAccountChange(
          address,
          (account, context) => updateFromAccount(account, context.slot),
          "confirmed",
        );
        subscriptionIds.push(subscriptionId);

        void connection
          .getAccountInfoAndContext(address, "confirmed")
          .then(({ value, context }) => updateFromAccount(value, context.slot))
          .catch((error: unknown) => {
            if (!active || latestSlots.has(job.id)) return;
            setStatuses((current) => ({
              ...current,
              [job.id]: {
                kind: "error",
                message:
                  error instanceof Error
                    ? error.message
                    : "Unable to read escrow from Solana",
              },
            }));
          });
      } catch (error) {
        setStatuses((current) => ({
          ...current,
          [job.id]: {
            kind: "error",
            message:
              error instanceof Error ? error.message : "Unable to derive escrow",
          },
        }));
      }
    }

    return () => {
      active = false;
      for (const subscriptionId of subscriptionIds) {
        void connection.removeAccountChangeListener(subscriptionId);
      }
    };
  }, [connection, jobs, publicKey]);

  return statuses;
}
