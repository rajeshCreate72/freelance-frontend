"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { syncEscrowState } from "@/api/shared/escrow";
import {
  anchorInstructionDiscriminator,
  decodeEscrowState,
  deriveEscrowAddress,
  ESCROW_PROGRAM_ID,
} from "@/lib/solana/escrow";
import type { EscrowAction } from "@/types/shared/escrow";

type EscrowActionVariables = {
  action: EscrowAction;
  jobId: string;
  solanaJobId: string;
  clientWalletAddress?: string | null;
  freelancerWalletAddress: string;
};

const TARGET_STATUS = {
  complete_job: "Completed",
  release_funds: "Released",
  claim_after_deadline: "Released",
  cancel_and_refund: "Cancelled",
} as const;

export function useEscrowAction(token: string | null) {
  const { connection } = useConnection();
  const { connected, publicKey, sendTransaction } = useWallet();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      action,
      jobId,
      solanaJobId,
      clientWalletAddress,
      freelancerWalletAddress,
    }: EscrowActionVariables) => {
      if (!token) throw new Error("Authentication required.");
      if (!connected || !publicKey)
        throw new Error("Connect your Solana wallet first.");

      const isClientAction =
        action === "release_funds" || action === "cancel_and_refund";
      const client = clientWalletAddress
        ? new PublicKey(clientWalletAddress)
        : isClientAction
          ? publicKey
          : null;
      if (!client)
        throw new Error("The linked client wallet address is missing.");
      const freelancer = new PublicKey(freelancerWalletAddress);
      const requiredSigner = isClientAction ? client : freelancer;
      if (!publicKey.equals(requiredSigner)) {
        throw new Error(
          `Connect the linked ${isClientAction ? "client" : "freelancer"} wallet to continue.`,
        );
      }

      const escrowAddress = deriveEscrowAddress(client, solanaJobId);
      const account = await connection.getAccountInfo(
        escrowAddress,
        "confirmed",
      );
      if (!account)
        throw new Error("The job's escrow account was not found on Solana.");
      const state = decodeEscrowState(account, client, solanaJobId);
      if (!state.freelancer.equals(freelancer)) {
        throw new Error(
          "The escrow freelancer does not match the selected account.",
        );
      }

      const targetStatus = TARGET_STATUS[action];
      if (state.status !== targetStatus) {
        if (action === "complete_job" && state.status !== "Accepted") {
          throw new Error(
            `Work can be completed only from Accepted state (current: ${state.status}).`,
          );
        }
        if (action === "release_funds" && state.status !== "Completed") {
          throw new Error(
            `Funds can be released only after completion (current: ${state.status}).`,
          );
        }
        if (action === "claim_after_deadline") {
          if (state.status !== "Completed") {
            throw new Error(
              `A deadline claim requires Completed state (current: ${state.status}).`,
            );
          }
          const claimableAt =
            state.completedAt + state.reviewWindow + state.gracePeriod;
          const slot = await connection.getSlot("confirmed");
          const chainTime = await connection.getBlockTime(slot);
          if (chainTime === null) {
            throw new Error("Could not read the current Solana time. Try again shortly.");
          }
          if (BigInt(chainTime) < claimableAt) {
            throw new Error(
              `Funds become claimable after ${new Date(Number(claimableAt) * 1000).toLocaleString()}.`,
            );
          }
        }
        if (action === "cancel_and_refund") {
          if (state.status !== "Funded" && state.status !== "Accepted") {
            throw new Error(
              `This escrow cannot be cancelled from ${state.status} state.`,
            );
          }
          const cancelAvailableAt = state.deadline + state.gracePeriod;
          const slot = await connection.getSlot("confirmed");
          const chainTime = await connection.getBlockTime(slot);
          if (chainTime === null) {
            throw new Error("Could not read the current Solana time. Try again shortly.");
          }
          if (BigInt(chainTime) <= cancelAvailableAt) {
            throw new Error(
              `The client can cancel after ${new Date(Number(cancelAvailableAt) * 1000).toLocaleString()}.`,
            );
          }
        }

        const keys =
          action === "release_funds"
            ? [
                { pubkey: client, isSigner: true, isWritable: false },
                { pubkey: escrowAddress, isSigner: false, isWritable: true },
                { pubkey: freelancer, isSigner: false, isWritable: true },
                {
                  pubkey: SystemProgram.programId,
                  isSigner: false,
                  isWritable: false,
                },
              ]
            : [
                {
                  pubkey: requiredSigner,
                  isSigner: true,
                  isWritable: action === "cancel_and_refund",
                },
                { pubkey: escrowAddress, isSigner: false, isWritable: true },
              ];
        const instruction = new TransactionInstruction({
          programId: ESCROW_PROGRAM_ID,
          keys,
          data: await anchorInstructionDiscriminator(action),
        });

        const signature = await sendTransaction(
          new Transaction().add(instruction),
          connection,
        );
        const confirmation = await connection.confirmTransaction(
          signature,
          "confirmed",
        );
        if (confirmation.value.err)
          throw new Error(`Solana rejected ${action}.`);

        const updatedAccount = await connection.getAccountInfo(
          escrowAddress,
          "confirmed",
        );
        if (!updatedAccount)
          throw new Error(
            "Could not reload escrow state after the transaction.",
          );
        const updated = decodeEscrowState(updatedAccount, client, solanaJobId);
        if (updated.status !== targetStatus) {
          throw new Error(
            `Transaction completed, but escrow state is ${updated.status}.`,
          );
        }
      }

      const synced = await syncEscrowState(jobId, token);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["client", "jobs"] }),
        queryClient.invalidateQueries({
          queryKey: ["freelancer", "applications"],
        }),
      ]);
      return synced;
    },
  });
}
