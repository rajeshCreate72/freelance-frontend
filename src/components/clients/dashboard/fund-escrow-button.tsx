"use client";

import { useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { Buffer } from "buffer";
import { useQueryClient } from "@tanstack/react-query";
import { apiCall } from "@/api";
import { useWalletSignature } from "@/hooks/useWalletSignature";
import type { Job } from "@/types/client";

const PROGRAM_ID = new PublicKey(
  "HfXLi5zKpUUUuNfRiX5mC7YWURacwGFabfY27sd89DMq",
);

function integerBytes(value: bigint, length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  let remaining = value;
  for (let i = 0; i < length; i++) {
    bytes[i] = Number(remaining & BigInt(255));
    remaining >>= BigInt(8);
  }
  if (remaining !== BigInt(0) && remaining !== BigInt(-1))
    throw new Error("Escrow value is out of range");
  return bytes;
}

async function anchorDiscriminator(name: string): Promise<Buffer> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`global:${name}`),
  );
  return Buffer.from(digest).subarray(0, 8);
}

function formatSol(lamports: string): string {
  if (!/^\d+$/.test(lamports)) return "Invalid budget";
  const padded = lamports.padStart(10, "0");
  const whole = BigInt(padded.slice(0, -9)).toLocaleString();
  const fraction = padded.slice(-9).replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole;
}

export default function FundEscrowButton({
  job,
  token,
}: {
  job: Job;
  token: string | null;
}) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const { requestWalletSignature } = useWalletSignature();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [deadline, setDeadline] = useState(() => {
    const date = new Date(Date.now() + 7 * 86400000);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  });
  const [graceDays, setGraceDays] = useState("2");
  const [reviewDays, setReviewDays] = useState("3");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fund() {
    setError(null);
    if (!token) throw new Error("Please log in again to fund this job.");
    if (!connected || !publicKey)
      throw new Error("Connect your Solana wallet first.");
    if (
      !job.solana_job_id ||
      !job.budget_lamports ||
      !job.freelancer_wallet_address
    ) {
      throw new Error(
        "The job, saved budget, or selected freelancer wallet is missing.",
      );
    }
    const deadlineSeconds = Math.floor(new Date(deadline).getTime() / 1000);
    const graceSeconds = Math.floor(Number(graceDays) * 86400);
    const reviewSeconds = Math.floor(Number(reviewDays) * 86400);
    if (
      !Number.isFinite(deadlineSeconds) ||
      deadlineSeconds <= Math.floor(Date.now() / 1000)
    ) {
      throw new Error("Choose a deadline in the future.");
    }
    if (
      !Number.isSafeInteger(graceSeconds) ||
      graceSeconds < 0 ||
      !Number.isSafeInteger(reviewSeconds) ||
      reviewSeconds < 0
    ) {
      throw new Error(
        "Grace and review periods must be valid non-negative day counts.",
      );
    }

    // Link the connected wallet to this signed-in client before using it for escrow.
    const signed = await requestWalletSignature(token);
    await apiCall<{ verified: boolean }>("/wallet/verify", {
      method: "POST",
      token,
      body: {
        wallet_address: signed.walletAddress,
        message: signed.message,
        signature: signed.signature,
      },
    });

    const jobId = BigInt(job.solana_job_id);
    const amount = BigInt(job.budget_lamports);
    const freelancer = new PublicKey(job.freelancer_wallet_address);
    const [escrow] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("escrow"),
        publicKey.toBuffer(),
        Buffer.from(integerBytes(jobId, 8)),
      ],
      PROGRAM_ID,
    );
    const existingEscrow = await connection.getAccountInfo(escrow, "confirmed");
    if (existingEscrow && !existingEscrow.owner.equals(PROGRAM_ID)) {
      throw new Error(
        "The derived escrow address is owned by an unexpected program.",
      );
    }
    const initializeData = Buffer.concat([
      await anchorDiscriminator("initialize_escrow"),
      Buffer.from(integerBytes(jobId, 8)),
      freelancer.toBuffer(),
      Buffer.from(integerBytes(amount, 8)),
      Buffer.from(integerBytes(BigInt(deadlineSeconds), 8)),
      Buffer.from(integerBytes(BigInt(graceSeconds), 8)),
      Buffer.from(integerBytes(BigInt(reviewSeconds), 8)),
    ]);
    const initialize = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: publicKey, isSigner: true, isWritable: true },
        { pubkey: escrow, isSigner: false, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data: initializeData,
    });
    const fundIx = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: publicKey, isSigner: true, isWritable: true },
        { pubkey: escrow, isSigner: false, isWritable: true },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      ],
      data: await anchorDiscriminator("fund_escrow"),
    });

    if (existingEscrow) {
      const onChainStatus = existingEscrow.data[80];
      if (onChainStatus === 0 || onChainStatus === 1) {
        // Funding already landed; retry only the backend's idempotent RPC verification.
        await apiCall("/jobs/" + job.id + "/escrow/verify-funding", {
          method: "POST",
          token,
        });
        await queryClient.invalidateQueries({ queryKey: ["client", "jobs"] });
        setOpen(false);
        return;
      }
      if (onChainStatus !== 5)
        throw new Error("The escrow exists in a state that cannot be funded.");
    }
    const transaction = existingEscrow
      ? new Transaction().add(fundIx)
      : new Transaction().add(initialize, fundIx);
    const signature = await sendTransaction(transaction, connection);
    const confirmation = await connection.confirmTransaction(
      signature,
      "confirmed",
    );
    if (confirmation.value.err)
      throw new Error("Solana rejected the escrow funding transaction.");
    await apiCall("/jobs/" + job.id + "/escrow/verify-funding", {
      method: "POST",
      token,
    });
    await queryClient.invalidateQueries({ queryKey: ["client", "jobs"] });
    setOpen(false);
  }

  async function handleFund() {
    setPending(true);
    try {
      await fund();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to fund escrow.",
      );
    } finally {
      setPending(false);
    }
  }

  if (job.funded)
    return (
      <span className="text-sm font-medium text-green-600">Escrow funded</span>
    );
  if (
    job.assignment_status !== "Assigned" &&
    job.assignment_status !== "Accepted"
  )
    return null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        disabled={!job.freelancer_wallet_address}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        Fund escrow
      </button>
      {!job.freelancer_wallet_address && (
        <p className="text-xs text-muted-foreground">
          The selected freelancer must connect and link a wallet before funding.
        </p>
      )}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`fund-title-${job.id}`}
            className="w-full max-w-lg space-y-4 rounded-xl border bg-background p-6 shadow-xl"
          >
            <div>
              <h2 id={`fund-title-${job.id}`} className="text-xl font-semibold">
                Start escrow and fund job
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your wallet will create the escrow and transfer the saved job
                budget in one transaction.
              </p>
            </div>
            <label className="block space-y-1 text-sm">
              Amount
              <p className="rounded-md border bg-muted/40 p-2">
                {job.budget_lamports
                  ? `${formatSol(job.budget_lamports)} SOL`
                  : "Job budget unavailable"}
              </p>
            </label>
            <label className="block space-y-1 text-sm">
              Deadline
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-md border bg-background p-2"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-sm">
                Grace period (days)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={graceDays}
                  onChange={(e) => setGraceDays(e.target.value)}
                  className="w-full rounded-md border bg-background p-2"
                />
              </label>
              <label className="space-y-1 text-sm">
                Review window (days)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={reviewDays}
                  onChange={(e) => setReviewDays(e.target.value)}
                  className="w-full rounded-md border bg-background p-2"
                />
              </label>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="rounded-md border px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={handleFund}
                className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
              >
                {pending ? "Waiting for wallet..." : "Create and fund escrow"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
