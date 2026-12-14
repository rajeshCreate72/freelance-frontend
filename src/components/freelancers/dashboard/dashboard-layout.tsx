"use client";

import { LogoutButton } from "@/components/ui/logout";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
}

const navigation = [
  {
    label: "Overview",
    href: "/freelancer/dashboard",
  },
  {
    label: "Find Jobs",
    href: "/freelancer/dashboard/jobs",
  },
  {
    label: "My Applications",
    href: "/freelancer/dashboard/applications",
  },
];

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row md:px-6">
        <aside className="w-full shrink-0 md:w-60 gap-y-4 flex flex-col">
          <div className="rounded-xl border bg-background p-4">
            <h2 className="mb-5 text-lg font-semibold">Freelancer Dashboard</h2>

            <nav className="flex gap-2 md:flex-col">
              {navigation.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/freelancer/dashboard" &&
                    pathname.startsWith(`${item.href}/`));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <LogoutButton />
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
