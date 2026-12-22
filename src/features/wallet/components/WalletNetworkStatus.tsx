"use client";

import { useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import type { WalletNetworkStatus as NetworkStatus } from "@/types/shared/wallet";

export default function WalletNetworkStatus() {
  const { connection } = useConnection();
  const { connected } = useWallet();

  const [status, setStatus] = useState<NetworkStatus>("checking");
  const [genesisHash, setGenesisHash] = useState<string | null>(null);

  useEffect(() => {
    if (!connected) {
      setStatus("checking");
      setGenesisHash(null);
      return;
    }

    let active = true;

    async function checkNetwork() {
      try {
        const endpoint = new URL(connection.rpcEndpoint);
        const hash = await connection.getGenesisHash();

        if (!active) return;

        setGenesisHash(hash);

        // This checks the configured RPC endpoint hostname.
        // It does not independently prove the cluster identity.
        setStatus(
          endpoint.hostname === "api.devnet.solana.com" ? "devnet" : "other",
        );
      } catch {
        if (active) {
          setStatus("error");
          setGenesisHash(null);
        }
      }
    }

    checkNetwork();

    return () => {
      active = false;
    };
  }, [connected, connection]);

  if (!connected) return null;

  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm text-muted-foreground">Solana Network</p>

      {status === "checking" && <p className="text-sm">Checking network...</p>}

      {status === "devnet" && (
        <p className="text-sm font-medium text-green-600">● Devnet</p>
      )}

      {status === "other" && (
        <p className="text-sm font-medium text-amber-600">
          ● Non-standard Devnet endpoint
        </p>
      )}

      {status === "error" && (
        <p className="text-sm text-red-500">Unable to verify RPC connection.</p>
      )}

      {genesisHash && (
        <p className="break-all text-xs text-muted-foreground">
          Genesis: {genesisHash}
        </p>
      )}
    </div>
  );
}
