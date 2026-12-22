"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/features/freelancer/dashboard/dashboard-layout";
import type { FreelancerDashboardLayoutProps } from "@/interfaces/freelancer/dashboard";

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
