"use client";

import { useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

export default function WalletBalance() {
  const { connection } = useConnection();
  const { publicKey, connected } = useWallet();

  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!connected || !publicKey) {
      setBalance(null);
      setError(null);
      return;
    }

    let active = true;
    let subscriptionId: number | undefined;

    async function fetchBalance() {
      try {
        setLoading(true);
        setError(null);

        const lamports = await connection.getBalance(publicKey!);

        if (active) {
          setBalance(lamports / LAMPORTS_PER_SOL);
        }
      } catch {
        if (active) {
          setError("Unable to fetch wallet balance.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchBalance();

    subscriptionId = connection.onAccountChange(
      publicKey,
      (accountInfo) => {
        if (active) {
          setBalance(accountInfo.lamports / LAMPORTS_PER_SOL);
        }
      },
      "confirmed",
    );

    return () => {
      active = false;

      if (subscriptionId !== undefined) {
        connection.removeAccountChangeListener(subscriptionId);
      }
    };
  }, [connected, publicKey, connection]);

  if (!connected) return null;

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm text-muted-foreground">Wallet Balance</p>

      {loading && balance === null ? (
        <p className="text-sm">Loading balance...</p>
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : balance !== null ? (
        <p className="text-lg font-semibold">{balance.toFixed(4)} SOL</p>
      ) : null}
    </div>
  );
}
