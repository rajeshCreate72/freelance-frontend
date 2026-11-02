"use client";

import { useRouter } from "next/navigation";

import { useJobs } from "@/hooks/queries/useJobs";

export default function JobsPage() {
  const router = useRouter();
  const { data, isPending, isError, error, refetch } = useJobs();
  const jobs = data ?? [];

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
            Freelance / Escrow
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Browse jobs
          </h1>

          <p className="mt-3 text-muted-foreground">
            Explore projects and find your next opportunity.
          </p>
        </header>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Available projects</h2>

          {!isPending && !isError && (
            <span className="text-sm text-muted-foreground">
              {jobs.length} jobs
            </span>
          )}
        </div>

        {isPending ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-lg border border-border p-6"
              >
                <div className="h-5 w-2/3 rounded bg-muted" />
                <div className="mt-4 h-4 w-full rounded bg-muted" />
                <div className="mt-2 h-4 w-4/5 rounded bg-muted" />
                <div className="mt-6 h-8 w-1/4 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-destructive/30 p-6">
            <p className="font-medium text-destructive">Failed to load jobs</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {error instanceof Error ? error.message : "Please try again."}
            </p>

            <button
              className="mt-4 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
              disabled={isPending}
              onClick={() => void refetch()}
              type="button"
            >
              Try again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center">
            <h3 className="text-lg font-semibold">No jobs available</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Check back later for new opportunities.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-rows-auto">
            {jobs.map((job) => (
              <article
                key={job.id}
                className="rounded-lg border border-border bg-card p-6 transition-colors hover:border-ring"
              >
                <h3 className="text-xl font-semibold">{job.title}</h3>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
                  {job.description}
                </p>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <button
                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                    onClick={() => router.push(`/jobs/${job.id}`)}
                    type="button"
                  >
                    View job
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
