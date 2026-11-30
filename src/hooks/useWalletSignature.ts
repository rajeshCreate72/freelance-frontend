"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import type { SignedWalletMessage, WalletNonceResponse } from "@/types/wallet";

export function useWalletSignature() {
  const { publicKey, signMessage, connected } = useWallet();

  async function requestWalletSignature(
    accessToken: string,
  ): Promise<SignedWalletMessage> {
    if (!connected || !publicKey) {
      throw new Error("Wallet is not connected");
    }

    if (!signMessage) {
      throw new Error("Connected wallet does not support message signing");
    }

    // 1. Request a nonce from the backend
    const nonceResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/wallet/nonce`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          wallet_address: publicKey.toBase58(),
        }),
      },
    );

    if (!nonceResponse.ok) {
      throw new Error("Failed to request wallet nonce");
    }

    const nonceData: WalletNonceResponse = await nonceResponse.json();

    // 2. Convert the exact message returned by backend into bytes
    const messageBytes = new TextEncoder().encode(nonceData.message);

    // 3. Request the wallet to sign those exact bytes
    const signatureBytes = await signMessage(messageBytes);

    // 4. Convert Uint8Array signature into Base64
    const signature = btoa(
      Array.from(signatureBytes)
        .map((byte) => String.fromCharCode(byte))
        .join(""),
    );

    return {
      walletAddress: publicKey.toBase58(),
      message: nonceData.message,
      signature,
    };
  }

  return {
    requestWalletSignature,
  };
}
