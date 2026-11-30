import Link from "next/link";
import type { FreelancerApplication } from "@/types/applications";

interface ApplicationCardProps {
  application: FreelancerApplication;
}

export default function ApplicationCard({ application }: ApplicationCardProps) {
  return (
    <article className="rounded-xl border bg-background p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{application.job_title}</h2>

          <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
            {application.description}
          </p>

          <p className="mt-3 text-xs text-muted-foreground">
            Applied on {new Date(application.applied_at).toLocaleDateString()}
          </p>
        </div>

        <div className="flex shrink-0 items-start">
          <Link
            href={`/jobs/${application.job_id}`}
            className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            View job
          </Link>
        </div>
      </div>

      <div className="mt-4 border-t pt-3">
        <p className="text-sm text-muted-foreground">Application submitted</p>
      </div>
    </article>
  );
}
