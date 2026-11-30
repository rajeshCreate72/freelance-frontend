"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("role");

    if (role === "freelancer") {
      router.replace("/freelancer/dashboard");
      return;
    }

    if (role !== "client") {
      router.replace("/403");
      return;
    }

    setAuthorized(true);
  }, [router]);

  if (!authorized) return null;

  return <>{children}</>;
}
