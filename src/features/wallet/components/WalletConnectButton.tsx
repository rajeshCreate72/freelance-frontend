"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";

export default function WalletConnectButton() {
  const { wallet, connected, connecting, publicKey, connect, disconnect } =
    useWallet();
  const { setVisible } = useWalletModal();

  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shortAddress = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}...${publicKey.toBase58().slice(-4)}`
    : "";

  async function handleWalletAction() {
    setError(null);

    if (!wallet) {
      setVisible(true);
      return;
    }

    try {
      if (connected) {
        setDisconnecting(true);
        await disconnect();
      } else {
        await connect();
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to connect wallet. Please try again.",
      );
    } finally {
      setDisconnecting(false);
    }
  }

  const buttonLabel = connecting
    ? "Connecting..."
    : disconnecting
      ? "Disconnecting..."
      : connected
        ? `Disconnect ${shortAddress}`
        : wallet
          ? `Connect ${wallet.adapter.name}`
          : "Select wallet";

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleWalletAction}
        disabled={connecting || disconnecting}
        className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {connected ? (
          <span className="h-2 w-2 rounded-full bg-green-500" />
        ) : (
          <span aria-hidden="true">◎</span>
        )}
        {buttonLabel}
      </button>

      {error && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
