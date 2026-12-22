"use client";

import Link from "next/link";
import { useAuthToken } from "@/hooks/useAuthToken";
import { useFreelancerApplications } from "@/hooks/queries/freelancer/useFreelancerApplications";
import ApplicationCard from "@/features/freelancer/jobs/applications/application-card";
import { useAcceptAssignment } from "@/hooks/mutations/freelancer/useAcceptAssignment";

export default function ApplicationsList() {
  const token = useAuthToken();
  const acceptMutation = useAcceptAssignment(token);

  const {
    data: applications,
    isPending,
    isError,
    error,
    refetch,
  } = useFreelancerApplications(token);

  if (isPending) {
    return (
      <p className="text-sm text-muted-foreground">Loading applications...</p>
    );
  }

  if (isError) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-destructive">
          {error.message || "Unable to load applications."}
        </p>

        <button
          onClick={() => refetch()}
          className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Applications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep track of the jobs you have applied for.
        </p>
      </div>

      {!applications?.length ? (
        <div className="rounded-xl border bg-background p-8 text-center">
          <h2 className="font-semibold">No applications yet</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            You haven{"'"}t applied to any jobs yet.
          </p>

          <Link
            href="/freelancer/dashboard/jobs"
            className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Find jobs
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {applications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              isAccepting={
                acceptMutation.isPending &&
                acceptMutation.variables?.job_id === application.job_id
              }
              isAccepted={
                application.assignment_status === "Accepted" ||
                (acceptMutation.isSuccess &&
                  acceptMutation.variables?.job_id === application.job_id)
              }
              acceptError={
                acceptMutation.isError &&
                acceptMutation.variables?.job_id === application.job_id
                  ? acceptMutation.error.message
                  : null
              }
              onAccept={() => acceptMutation.mutate(application)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
