"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { acceptAssignment } from "@/api/freelancer/assignments";
import type { FreelancerApplication } from "@/types/freelancer/applications";
import {
  anchorInstructionDiscriminator,
  decodeEscrowStatus,
  deriveEscrowAddress,
  ESCROW_PROGRAM_ID,
} from "@/lib/solana/escrow";

export function useAcceptAssignment(token: string | null) {
  const queryClient = useQueryClient();
  const { connection } = useConnection();
  const { connected, publicKey, sendTransaction } = useWallet();

  return useMutation({
    mutationFn: async (application: FreelancerApplication) => {
      if (!token) {
        throw new Error("Authentication required");
      }
      if (!connected || !publicKey) {
        throw new Error("Connect your linked Solana wallet before accepting.");
      }
      if (
        !application.solana_job_id ||
        !application.client_wallet_address ||
        !application.freelancer_wallet_address
      ) {
        throw new Error("The job's escrow or linked wallet details are missing.");
      }

      const expectedFreelancer = new PublicKey(
        application.freelancer_wallet_address,
      );
      if (!publicKey.equals(expectedFreelancer)) {
        throw new Error(
          "Connect the same Solana wallet you linked to your freelancer account.",
        );
      }

      const clientWallet = new PublicKey(application.client_wallet_address);
      const escrowAddress = deriveEscrowAddress(
        clientWallet,
        application.solana_job_id,
      );
      const escrowAccount = await connection.getAccountInfo(
        escrowAddress,
        "confirmed",
      );
      if (!escrowAccount) {
        throw new Error("The job's escrow account was not found on Solana.");
      }

      const escrowStatus = decodeEscrowStatus(
        escrowAccount,
        clientWallet,
        application.solana_job_id,
      );
      if (escrowStatus !== "Funded" && escrowStatus !== "Accepted") {
        throw new Error(
          `The escrow must be Funded before you can accept it (current state: ${escrowStatus}).`,
        );
      }

      if (escrowStatus === "Funded") {
        const acceptInstruction = new TransactionInstruction({
          programId: ESCROW_PROGRAM_ID,
          keys: [
            { pubkey: publicKey, isSigner: true, isWritable: false },
            { pubkey: escrowAddress, isSigner: false, isWritable: true },
          ],
          data: await anchorInstructionDiscriminator("accept_job"),
        });
        const signature = await sendTransaction(
          new Transaction().add(acceptInstruction),
          connection,
        );
        const confirmation = await connection.confirmTransaction(
          signature,
          "confirmed",
        );
        if (confirmation.value.err) {
          throw new Error("Solana rejected the accept_job transaction.");
        }

        const acceptedAccount = await connection.getAccountInfo(
          escrowAddress,
          "confirmed",
        );
        if (!acceptedAccount) {
          throw new Error("Could not reload the escrow account after accepting.");
        }
        const acceptedStatus = decodeEscrowStatus(
          acceptedAccount,
          clientWallet,
          application.solana_job_id,
        );
        if (acceptedStatus !== "Accepted") {
          throw new Error(
            `Solana confirmed the transaction, but escrow state is ${acceptedStatus}. The backend was not updated.`,
          );
        }
      }

      // The API updates PostgreSQL only after the wallet transaction succeeds
      // or RPC already reports the escrow as Accepted.
      return acceptAssignment(application.job_id, token);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["freelancer"],
      });
    },
  });
}
