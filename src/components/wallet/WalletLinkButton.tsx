"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { apiCall } from "@/api";
import { useAuthToken } from "@/hooks/useAuthToken";
import { useWalletSignature } from "@/hooks/useWalletSignature";

export default function WalletLinkButton() {
  const token = useAuthToken();
  const { connected, publicKey } = useWallet();
  const { requestWalletSignature } = useWalletSignature();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function linkWallet() {
    setPending(true);
    setMessage(null);
    setError(null);
    try {
      if (!token) throw new Error("Please log in again.");
      if (!connected || !publicKey)
        throw new Error("Connect your wallet first.");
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
      setMessage("Wallet verified and linked to your account.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to link wallet.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={linkWallet}
        disabled={!connected || pending}
        className="rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Verifying wallet..." : "Verify and link wallet"}
      </button>
      {message && <p className="text-sm text-green-600">{message}</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
