"use client";

import Link from "next/link";
import { useAuthToken } from "@/hooks/useAuthToken";
import { useEffect } from "react";
import { useJobs } from "@/hooks/queries/shared/useJobs";
import { useFreelancerApplications } from "@/hooks/queries/freelancer/useFreelancerApplications";
import { useFreelancerMe } from "@/hooks/queries/freelancer/useFreelancerMe";
import WalletConnectButton from "@/features/wallet/components/WalletConnectButton";
import WalletLinkButton from "@/features/wallet/components/WalletLinkButton";
import WalletBalance from "@/features/wallet/components/WalletBalance";
import { LogoutButton } from "@/components/ui/logout";

export default function DashboardOverview() {
  const token = useAuthToken();
  const profileQuery = useFreelancerMe(token);

  const {
    data: jobs,
    isPending: isJobsPending,
    isError: isJobsError,
  } = useJobs();

  const {
    data: applications,
    isPending: isApplicationsPending,
    isError: isApplicationsError,
  } = useFreelancerApplications(token);

  const isLoading = isJobsPending || isApplicationsPending;

  useEffect(() => {
    if (window.location.hash !== "#profile") return;
    requestAnimationFrame(() => {
      document.getElementById("profile")?.scrollIntoView({ block: "start" });
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your job search and applications.
        </p>
      </div>

      <section id="profile" className="scroll-mt-6 rounded-xl border bg-background p-5">
        <h2 className="font-semibold">Your profile</h2>
        <div className="mt-3 space-y-2 text-sm">
          {profileQuery.isPending ? (
            <p className="text-muted-foreground">Loading profile...</p>
          ) : profileQuery.isError ? (
            <p className="text-destructive">
              {profileQuery.error instanceof Error
                ? profileQuery.error.message
                : "Unable to load profile."}
            </p>
          ) : profileQuery.data ? (
            <>
              <p><span className="font-medium">Username:</span> {profileQuery.data.username}</p>
              <p><span className="font-medium">Email:</span> {profileQuery.data.email}</p>
            </>
          ) : (
            <p className="text-muted-foreground">No profile information available.</p>
          )}
        </div>
      </section>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border bg-background p-5">
            <p className="text-sm text-muted-foreground">Available Jobs</p>

            <p className="mt-2 text-3xl font-bold">
              {isJobsError ? "—" : (jobs?.length ?? 0)}
            </p>

            <Link
              href="/freelancer/dashboard/jobs"
              className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
            >
              Browse jobs →
            </Link>
          </div>

          <div className="rounded-xl border bg-background p-5">
            <p className="text-sm text-muted-foreground">My Applications</p>

            <p className="mt-2 text-3xl font-bold">
              {isApplicationsError ? "—" : (applications?.length ?? 0)}
            </p>

            <Link
              href="/freelancer/dashboard/applications"
              className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
            >
              View applications →
            </Link>
          </div>
        </div>
      )}

      {(isJobsError || isApplicationsError) && (
        <p className="text-sm text-destructive">
          Some dashboard information could not be loaded. Visit the
          corresponding section to retry.
        </p>
      )}

      <div className="rounded-xl border bg-background p-5">
        <div className="space-y-1">
          <h2 className="font-semibold">Solana Wallet</h2>
          <p className="text-sm text-muted-foreground">
            Connect your wallet to receive payments from completed projects.
          </p>
        </div>

        <div className="mt-4">
          <WalletConnectButton />
          <WalletLinkButton />
          <WalletBalance />
        </div>
      </div>

      <div className="rounded-xl border bg-background p-5">
        <h2 className="font-semibold">Get started</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Find opportunities that match your skills and submit your
          applications.
        </p>

        <Link
          href="/freelancer/dashboard/jobs"
          className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Explore jobs
        </Link>
      </div>
    </div>
  );
}
