"use client";

import Link from "next/link";
import { useJob } from "@/hooks/queries/shared/useJob";
import type { JobDetailsProps } from "@/interfaces/shared/jobs";

export default function JobDetails({ id }: JobDetailsProps) {
  const { data: job, isPending, isError, error, refetch } = useJob(id);

  if (isPending) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p>Loading job details...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p className="text-red-500">
          {error.message || "Unable to load job details."}
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-md bg-primary px-4 py-2 text-white"
        >
          Retry
        </button>

        <Link href="/jobs" className="ml-4 underline">
          Back to jobs
        </Link>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <p>Job not found.</p>
        <Link href="/jobs" className="mt-4 inline-block underline">
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <Link
        href="/jobs"
        className="mb-6 inline-block text-sm text-muted-foreground hover:underline"
      >
        ← Back to jobs
      </Link>

      <article className="rounded-xl border p-6">
        <h1 className="text-2xl font-bold">{job.title}</h1>

        <div className="mt-6">
          <h2 className="text-lg font-semibold">Job Description</h2>

          <p className="mt-2 whitespace-pre-wrap text-muted-foreground">
            {job.description}
          </p>
        </div>
      </article>
    </main>
  );
}
