"use client";

import QueryProvider from "@/providers/QueryProvider";
import SolanaProvider from "@/providers/SolanaProvider";
import type { AppProvidersProps } from "@/interfaces/shared/providers";

export default function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <SolanaProvider>{children}</SolanaProvider>
    </QueryProvider>
  );
}
