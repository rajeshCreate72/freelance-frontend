import Link from "next/link";
import JobSubmissionForm from "@/features/freelancer/jobs/submit-work/job-submission-form";
import type { ApplicationCardProps } from "@/interfaces/freelancer/jobs";
import EscrowActionButton from "@/features/escrow/components/EscrowActionButton";
import { useAuthToken } from "@/hooks/useAuthToken";

export default function ApplicationCard({
  application,
  isAccepting,
  isAccepted,
  acceptError,
  onAccept,
}: ApplicationCardProps) {
  const token = useAuthToken();
  const assignmentStatus = isAccepted
    ? "Accepted"
    : application.assignment_status;
  const isAssignedToYou = application.assigned_ty === true;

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

        <div className="flex shrink-0 items-start gap-2">
          <Link
            href={"/jobs/" + application.job_id}
            className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            View job
          </Link>

          {isAssignedToYou && assignmentStatus === "Assigned" && application.funded === true && (
            <button
              type="button"
              onClick={onAccept}
              disabled={isAccepting}
              className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAccepting ? "Accepting..." : "Accept job"}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 border-t pt-3">
        <p className="text-sm text-muted-foreground">
          {assignmentStatus === "Accepted"
            ? "You accepted this assignment."
            : isAssignedToYou
              ? application.funded === true
                ? "The client selected you and funded the escrow. Review the terms and accept when ready."
                : "The client selected you. Waiting for the client to fund the escrow before you can accept."
              : "Application submitted — waiting for the client to select a freelancer."}
        </p>
        {acceptError && (
          <p className="mt-2 text-sm text-destructive">{acceptError}</p>
        )}
      </div>

      {assignmentStatus === "Accepted" && (
        <div className="mt-4 border-t pt-4">
          {application.escrow_status === "Completed" && application.solana_job_id && application.client_wallet_address && application.freelancer_wallet_address && (
            <div className="mb-4">
              <EscrowActionButton
                action="claim_after_deadline"
                jobId={application.job_id}
                solanaJobId={application.solana_job_id}
                clientWalletAddress={application.client_wallet_address}
                freelancerWalletAddress={application.freelancer_wallet_address}
                token={token}
              />
            </div>
          )}
          <JobSubmissionForm
            jobId={application.job_id}
            solanaJobId={application.solana_job_id}
            clientWalletAddress={application.client_wallet_address ?? ""}
            freelancerWalletAddress={application.freelancer_wallet_address ?? ""}
          />
        </div>
      )}
    </article>
  );
}
