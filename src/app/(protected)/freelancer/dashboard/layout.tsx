"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/freelancers/dashboard/dashboard-layout";

interface FreelancerDashboardLayoutProps {
  children: ReactNode;
}

export default function FreelancerDashboardLayout({
  children,
}: FreelancerDashboardLayoutProps) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("role");

    if (role === "client") {
      router.replace("/clients/dashboard");
      return;
    }

    if (role !== "freelancer") {
      router.replace("/403");
      return;
    }

    setAuthorized(true);
  }, [router]);

  if (!authorized) return null;

  return <DashboardLayout>{children}</DashboardLayout>;
}
