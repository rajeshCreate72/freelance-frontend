import type { JobApplication } from "@/types/applications";

interface ApplicantCardProps {
  application: JobApplication;
  isAssigning: boolean;
  isAssigned: boolean;
  error: string | null;
  onAssign: () => void;
}

export default function ApplicantCard({
  application,
  isAssigning,
  isAssigned,
  error,
  onAssign,
}: ApplicantCardProps) {
  return (
    <article className="rounded-xl border bg-background p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div>
          <h2 className="text-lg font-semibold">
            {application.freelancer_username}
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Applied on {new Date(application.created_at).toLocaleDateString()}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Freelancer ID: {application.freelancer_id}
          </p>
        </div>

        <div className="flex items-start">
          <button
            type="button"
            onClick={onAssign}
            disabled={isAssigning || isAssigned}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAssigned
              ? "Assigned"
              : isAssigning
                ? "Assigning..."
                : "Assign freelancer"}
          </button>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
    </article>
  );
}
