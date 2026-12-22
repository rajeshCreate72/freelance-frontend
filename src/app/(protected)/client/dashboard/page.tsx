"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { syncEscrowState } from "@/api/shared/escrow";
import { useClientJobs, useClientProfile, clientQueryKeys } from "@/hooks/queries/client/useClient";
import { useCreateJob } from "@/hooks/mutations/client/useCreateJob";
import CreateJobForm from "@/features/client/jobs/post-job/create-job-form";
import { useAuthToken } from "@/hooks/useAuthToken";
import { solToLamports } from "@/lib/utils";
import { LogoutButton } from "@/components/ui/logout";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import WalletConnectButton from "@/features/wallet/components/WalletConnectButton";
import WalletBalance from "@/features/wallet/components/WalletBalance";
import WalletNetworkStatus from "@/features/wallet/components/WalletNetworkStatus";
import WalletLinkButton from "@/features/wallet/components/WalletLinkButton";
import FundEscrowButton from "@/features/client/jobs/escrow/fund-escrow-button";
import SyncEscrowButton from "@/features/client/jobs/escrow/sync-escrow-button";
import EscrowStateLabel from "@/features/client/jobs/escrow/escrow-state-label";
import EscrowActionButton from "@/features/escrow/components/EscrowActionButton";
import { useEscrowStatuses } from "@/hooks/useEscrowStatuses";
import type { Job } from "@/types/client/jobs";
import type { CreateJobFormData } from "@/types/client/jobs";

const EMPTY_JOBS: Job[] = [];

export default function ClientDashboardPage() {
  const router = useRouter();
  const token = useAuthToken();
  const profileQuery = useClientProfile(token);
  const jobsQuery = useClientJobs(token);
  const jobs = jobsQuery.data ?? EMPTY_JOBS;
  const escrowStatuses = useEscrowStatuses(jobs);
  const queryClient = useQueryClient();
  const escrowSyncInFlight = useRef(new Set<string>());
  const createJobMutation = useCreateJob(token ?? "");
  const [createJobOpen, setCreateJobOpen] = useState(false);

  useEffect(() => {
    if (token === undefined) return;
    if (!token) router.replace("/login");
  }, [router, token]);

  useEffect(() => {
    if (window.location.hash !== "#profile") return;
    requestAnimationFrame(() => {
      document.getElementById("profile")?.scrollIntoView({ block: "start" });
    });
  }, []);

  useEffect(() => {
    if (!token || !jobsQuery.data) return;

    // Re-read every assigned escrow so later on-chain state changes reach the DB.
    const jobsToSync = jobsQuery.data.filter(
      (job) =>
        Boolean(job.assignment_status) &&
        !escrowSyncInFlight.current.has(job.id),
    );
    if (jobsToSync.length === 0) return;

    for (const job of jobsToSync) escrowSyncInFlight.current.add(job.id);

    void Promise.all(
      jobsToSync.map(async (job) => {
        try {
          const result = await syncEscrowState(job.id, token);
          if (result.funded) {
            queryClient.setQueryData<Job[]>(clientQueryKeys.jobs, (current) =>
              current?.map((currentJob) =>
                currentJob.id === result.job_id
                  ? { ...currentJob, funded: true }
                  : currentJob,
              ),
            );
          }
          return null;
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Escrow verification failed";
          // A pending escrow is expected before the client funds it.
          if (message.toLowerCase().includes("pending")) return null;
          return message;
        } finally {
          escrowSyncInFlight.current.delete(job.id);
        }
      }),
    ).then((errors) => {
      const failures = errors.filter((message): message is string => message !== null);
      if (failures.length > 0) {
        toast.error(
          `Could not verify escrow for ${failures.length} assigned job${failures.length === 1 ? "" : "s"}. Check wallet links and backend Solana RPC configuration.`,
        );
      }
    });
  }, [jobsQuery.data, queryClient, token]);

  async function handleCreateJob(data: CreateJobFormData) {
    if (!token) {
      toast.error("Please log in to create a job.");
      throw new Error("Please log in to create a job.");
    }

    try {
      await createJobMutation.mutateAsync({
        title: data.title,
        description: data.description,
        budget_lamports: solToLamports(data.amount),
      });
      toast.success("Job posted.");
      setCreateJobOpen(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create the job.";
      toast.error(message);
      throw error;
    }
  }

  const profile = profileQuery.data;

  if (token === undefined || !token) {
    return <p className="p-6">Redirecting to login...</p>;
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 md:flex-row">
        <aside className="w-full shrink-0 md:w-64">
          <div className="sticky top-6 space-y-5 rounded-xl border bg-card p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                Client workspace
              </p>
              <h1 className="mt-1 text-xl font-bold">Dashboard</h1>
            </div>

            <nav className="space-y-2">
              <Dialog.Root open={createJobOpen} onOpenChange={setCreateJobOpen}>
                <Button
                  className="w-full justify-start"
                  onClick={() => setCreateJobOpen(true)}
                >
                  + Create a job
                </Button>

                <Dialog.Portal>
                  <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 data-[open]:opacity-100 data-[closed]:opacity-0" />

                  <Dialog.Viewport className="fixed inset-0 z-50 flex justify-end overflow-hidden">
                    <Dialog.Popup className="h-full w-full max-w-xl overflow-y-auto border-l bg-background p-6 shadow-xl outline-none transition-transform duration-300 data-[open]:translate-x-0 data-[closed]:translate-x-full">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Dialog.Title className="text-xl font-semibold">
                            Create a job
                          </Dialog.Title>
                          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                            Add the project details and budget.
                          </Dialog.Description>
                        </div>

                        <Dialog.Close
                          aria-label="Close create job panel"
                          className="rounded-md px-3 py-2 text-sm hover:bg-muted"
                        >
                          <X size={20} />
                        </Dialog.Close>
                      </div>

                      <div className="mt-6">
                        <CreateJobForm
                          onSubmit={handleCreateJob}
                          isPending={createJobMutation.isPending}
                        />
                      </div>
                    </Dialog.Popup>
                  </Dialog.Viewport>
                </Dialog.Portal>
              </Dialog.Root>
            </nav>

            <div className="flex items-center justify-between border-t pt-4">
              <ThemeToggle />
              <LogoutButton />
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1 space-y-6">
          <section id="profile" className="scroll-mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>
                  Your client account information.
                </CardDescription>
              </CardHeader>
              <CardContent>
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
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Username:</span>{" "}
                      {profile.username}
                    </p>
                    <p>
                      <span className="font-medium">Email:</span>{" "}
                      {profile.email}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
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
                  <WalletLinkButton />
                  <WalletBalance />
                  <WalletNetworkStatus />
                </div>
              </CardContent>
            </Card>
          </section>

          <section id="your-jobs" className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Your Jobs</h2>
              <p className="text-sm text-muted-foreground">
                Review applicants and manage your postings.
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
                </CardContent>
              </Card>
            ) : jobs.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center">
                  <p className="font-medium">No jobs yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Create your first job using the button in the sidebar.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {jobs.map((job) => {
                  const escrowState = escrowStatuses[job.id];
                  return (
                  <Card key={job.id}>
                    <CardHeader>
                      <CardTitle>{job.title}</CardTitle>
                      {job.status && (
                        <CardDescription>Status: {job.status}</CardDescription>
                      )}
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                        {job.description}
                      </p>

                      {!job.assignment_status && (
                        <a
                          className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                          href={"/client/dashboard/jobs/" + job.id + "/applications"}
                        >
                          View applicants
                        </a>
                      )}
                      {job.assignment_status && (
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="text-sm text-muted-foreground">Freelancer selected · {job.assignment_status}</p>
                          <EscrowStateLabel state={escrowStatuses[job.id]} />
                          <SyncEscrowButton jobId={job.id} token={token} />
                          <FundEscrowButton
                            job={job}
                            token={token}
                            escrowState={escrowStatuses[job.id]}
                          />
                          {job.solana_job_id && job.freelancer_wallet_address && escrowState?.kind === "ready" && (
                            <>
                              {escrowState.status === "Completed" && (
                                <EscrowActionButton
                                  action="release_funds"
                                  jobId={job.id}
                                  solanaJobId={job.solana_job_id}
                                  freelancerWalletAddress={job.freelancer_wallet_address}
                                  token={token}
                                />
                              )}
                              {(escrowState.status === "Funded" || escrowState.status === "Accepted") && (
                                <EscrowActionButton
                                  action="cancel_and_refund"
                                  jobId={job.id}
                                  solanaJobId={job.solana_job_id}
                                  freelancerWalletAddress={job.freelancer_wallet_address}
                                  token={token}
                                />
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
