"use client";

import type { ReactNode } from "react";
import QueryProvider from "@/providers/QueryProvider";
import SolanaProvider from "@/providers/SolanaProvider";

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <SolanaProvider>{children}</SolanaProvider>
    </QueryProvider>
  );
}
