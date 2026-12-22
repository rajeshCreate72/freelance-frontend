"use client";

import Link from "next/link";

import { useAuthToken } from "@/hooks/useAuthToken";
import { useClientJobs } from "@/hooks/queries/client/useClient";
import { Button } from "@/components/ui/button";
import SyncEscrowButton from "@/features/client/jobs/escrow/sync-escrow-button";
import EscrowStateLabel from "@/features/client/jobs/escrow/escrow-state-label";
import { useEscrowStatuses } from "@/hooks/useEscrowStatuses";
import EscrowActionButton from "@/features/escrow/components/EscrowActionButton";
import type { Job } from "@/types/client/jobs";
import type { ClientJobDetailsProps } from "@/interfaces/client/jobs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const EMPTY_JOBS: Job[] = [];

function formatLamports(value: string): string {
  const digits = value.trim();

  if (!/^\d+$/.test(digits)) {
    throw new Error("Invalid lamports value");
  }

  const padded = digits.padStart(10, "0");
  const whole = padded.slice(0, -9).replace(/^0+(?=\d)/, "");
  const fraction = padded.slice(-9).replace(/0+$/, "");

  return fraction ? `${whole}.${fraction}` : whole;
}

export default function ClientJobDetails({ jobId }: ClientJobDetailsProps) {
  const token = useAuthToken();
  const jobsQuery = useClientJobs(token);
  const jobs = jobsQuery.data ?? EMPTY_JOBS;
  const escrowStatuses = useEscrowStatuses(jobs);

  if (jobsQuery.isPending) {
    return <p className="p-6">Loading job...</p>;
  }

  if (jobsQuery.isError) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 p-6">
        <p className="text-destructive">
          {jobsQuery.error instanceof Error
            ? jobsQuery.error.message
            : "Unable to load this job."}
        </p>
        <Button
          variant="outline"
          disabled={jobsQuery.isFetching}
          onClick={() => void jobsQuery.refetch()}
        >
          {jobsQuery.isFetching ? "Retrying..." : "Retry"}
        </Button>
      </main>
    );
  }

  const job = jobs.find((item) => item.id === jobId);

  if (!job) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 p-6">
        <p>Job not found in your client account.</p>
        <Link className="underline" href="/client/dashboard">
          Back to dashboard
        </Link>
      </main>
    );
  }

  const escrowState = escrowStatuses[job.id];

  const budgetLamports =
    "budget_lamports" in job &&
    typeof job.budget_lamports === "string" &&
    job.budget_lamports.length > 0
      ? job.budget_lamports
      : null;

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <Link className="text-sm underline" href="/client/dashboard">
        ← Back to dashboard
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>{job.title}</CardTitle>
          <CardDescription>Job ID: {job.id}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <section>
            <h2 className="font-semibold">Description</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
              {job.description}
            </p>
          </section>

          {budgetLamports !== null && (
            <section>
              <h2 className="font-semibold">Budget</h2>
              <p className="mt-1 text-sm">
                {formatLamports(budgetLamports)} SOL
              </p>
            </section>
          )}

          {!job.assignment_status && (
            <Link
              href={"/client/dashboard/jobs/" + job.id + "/applications"}
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              View applicants
            </Link>
          )}
          {job.assignment_status && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-muted-foreground">
                Freelancer selected · {job.assignment_status}
              </p>
              <EscrowStateLabel state={escrowStatuses[job.id]} />
              <SyncEscrowButton jobId={job.id} token={token} />
              {job.solana_job_id && job.freelancer_wallet_address && escrowState?.kind === "ready" && (
                <>
                  {escrowState.status === "Completed" && (
                    <EscrowActionButton action="release_funds" jobId={job.id} solanaJobId={job.solana_job_id} freelancerWalletAddress={job.freelancer_wallet_address} token={token} />
                  )}
                  {(escrowState.status === "Funded" || escrowState.status === "Accepted") && (
                    <EscrowActionButton action="cancel_and_refund" jobId={job.id} solanaJobId={job.solana_job_id} freelancerWalletAddress={job.freelancer_wallet_address} token={token} />
                  )}
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
