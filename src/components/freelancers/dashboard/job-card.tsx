import Link from "next/link";
import type { Job } from "@/types/jobs";

interface JobCardProps {
  job: Job;
  hasApplied: boolean;
  canApply: boolean;
  isApplying: boolean;
  applyError: string | null;
  onApply: () => void;
}

export default function JobCard({
  job,
  hasApplied,
  canApply,
  isApplying,
  applyError,
  onApply,
}: JobCardProps) {
  return (
    <article className="rounded-xl border bg-background p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{job.title}</h2>

          <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
            {job.description}
          </p>

          <p className="mt-3 text-xs text-muted-foreground">
            Posted {new Date(job.created_at).toLocaleDateString()}
          </p>
        </div>

        <div className="flex shrink-0 flex-row items-start gap-2 sm:flex-col">
          <Link
            href={`/jobs/${job.id}`}
            className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            View details
          </Link>

          <button
            onClick={onApply}
            disabled={hasApplied || !canApply || isApplying}
            className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {hasApplied ? "Applied" : isApplying ? "Applying..." : "Apply now"}
          </button>
        </div>
      </div>

      {applyError && (
        <p className="mt-3 text-sm text-destructive">{applyError}</p>
      )}
    </article>
  );
}
