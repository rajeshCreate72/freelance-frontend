"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useClientJobs, useClientProfile } from "@/hooks/queries/useClient";
import { useCreateJob } from "@/hooks/mutations/useCreateJob";
import CreateJobForm, {
  type CreateJobFormData,
} from "@/components/clients/dashboard/CreateJobForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuthToken } from "@/hooks/useAuthToken";
import WalletConnectButton from "@/components/wallet/WalletConnectButton";
import WalletBalance from "@/components/wallet/WalletBalance";
import WalletNetworkStatus from "@/components/wallet/WalletNetworkStatus";
import Link from "next/link";
import { solToLamports } from "@/lib/utils";
import { LogoutButton } from "@/components/ui/logout";

export default function ClientDashboardPage() {
  const router = useRouter();
  const token = useAuthToken();
  const profileQuery = useClientProfile(token);
  const jobsQuery = useClientJobs(token);
  const createJobMutation = useCreateJob(token ?? "");

  useEffect(() => {
    if (token === undefined) return;
    if (!token) router.replace("/login");
  }, [router, token]);

  async function handleCreateJob(data: CreateJobFormData) {
    if (!token) {
      toast.error("Please log in to create a job.");
      throw new Error("Please log in to create a job.");
    }

    try {
      // The API contract currently accepts only title and description.
      // Keep the budget out of the request until the backend persists it.
      await createJobMutation.mutateAsync({
        title: data.title,
        description: data.description,
        budget_lamports: solToLamports(data.amount),
      });
      toast.success("Job posted. The planned budget was not saved or funded.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create the job.";
      toast.error(message);
      throw error;
    }
  }

  if (token === undefined || !token) {
    return <p className="p-6">Redirecting to login...</p>;
  }

  const profile = profileQuery.data;
  const jobs = jobsQuery.data ?? [];

  return (
    <main className="min-h-screen bg-background text-foreground transition-colors">
      <div className="mx-auto w-full max-w-5xl space-y-8 p-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your profile and job postings.
            </p>
          </div>
          <div className="flex items-end justify-end gap-x-4">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your client account information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {profileQuery.isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-5 w-56" />
              </div>
            ) : profileQuery.isError ? (
              <p className="text-sm text-destructive">
                {profileQuery.error instanceof Error
                  ? profileQuery.error.message
                  : "Unable to load profile."}
              </p>
            ) : profile ? (
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Username:</span>{" "}
                  {profile.username}
                </p>
                <p>
                  <span className="font-medium">Email:</span> {profile.email}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">
                No profile information available.
              </p>
            )}

            <div className="space-y-3 border-t pt-5">
              <div>
                <h3 className="font-semibold">Solana Wallet</h3>
                <p className="text-sm text-muted-foreground">
                  Connect your wallet to view its balance and network.
                </p>
              </div>
              <WalletConnectButton />
              <WalletBalance />
              <WalletNetworkStatus />
            </div>
          </CardContent>
        </Card>

        <CreateJobForm
          onSubmit={handleCreateJob}
          isPending={createJobMutation.isPending}
        />

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">Your Jobs</h2>
            <p className="text-sm text-muted-foreground">
              Jobs you have posted.
            </p>
          </div>
          {jobsQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : jobsQuery.isError ? (
            <Card>
              <CardContent className="py-6">
                <p className="text-sm text-destructive">
                  {jobsQuery.error instanceof Error
                    ? jobsQuery.error.message
                    : "Unable to load your jobs."}
                </p>
                <Button
                  className="mt-3"
                  variant="outline"
                  disabled={jobsQuery.isFetching}
                  onClick={() => void jobsQuery.refetch()}
                >
                  {jobsQuery.isFetching ? "Retrying..." : "Retry"}
                </Button>
              </CardContent>
            </Card>
          ) : jobs.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="font-medium">No jobs yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create your first job using the form above.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {jobs.map((job) => (
                <Card key={job.id}>
                  <CardHeader>
                    <CardTitle>{job.title}</CardTitle>
                    {job.status && (
                      <CardDescription>Status: {job.status}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap text-sm">
                      {job.description}
                    </p>
                  </CardContent>
                  <Link
                    className="text-sm underline"
                    href={`/client/dashboard/jobs/${job.id}`}
                  >
                    Open job details
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
