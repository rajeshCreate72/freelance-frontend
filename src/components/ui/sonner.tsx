"use client";

import { Toaster as Sonner } from "sonner";
import { useTheme } from "@/hooks/use-theme";

export function Toaster() {
  const { theme } = useTheme();

  return <Sonner closeButton position="top-right" richColors theme={theme} />;
}
