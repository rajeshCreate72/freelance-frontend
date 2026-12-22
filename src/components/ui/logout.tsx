"use client";

import { LogOut } from "lucide-react";
import { useLogout } from "@/hooks/mutations/shared/useLogout";

export function LogoutButton() {
  const logout = useLogout();

  return (
    <button
      type="button"
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
      className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#f0a500]/60 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#ffcc44] transition-all hover:-translate-y-0.5 hover:border-[#ffcc44] hover:bg-[#f0a500]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffcc44] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <LogOut aria-hidden="true" className="size-4" />
      {logout.isPending ? "Logging out…" : "Log out"}
    </button>
  );
}
