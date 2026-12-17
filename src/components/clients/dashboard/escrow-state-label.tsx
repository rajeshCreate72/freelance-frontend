import type { EscrowStatusRead } from "@/lib/solana/escrow";

export default function EscrowStateLabel({
  state,
}: {
  state: EscrowStatusRead | undefined;
}) {
  let label: string;
  let color = "text-muted-foreground";

  switch (state?.kind) {
    case "loading":
      label = "Checking Solana...";
      break;
    case "wallet-disconnected":
      label = "Connect the client wallet to read escrow state";
      break;
    case "uninitialized":
      label = "Escrow not initialized";
      break;
    case "error":
      label = `Escrow unavailable: ${state.message}`;
      color = "text-destructive";
      break;
    case "ready":
      label = `On-chain escrow: ${state.status}`;
      color =
        state.status === "Funded" || state.status === "Accepted"
          ? "text-green-600"
          : state.status === "Cancelled"
            ? "text-destructive"
            : "text-muted-foreground";
      break;
    default:
      label = "Escrow state unavailable";
  }

  return <p className={`text-sm ${color}`}>{label}</p>;
}
