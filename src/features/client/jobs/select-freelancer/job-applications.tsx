"use client";

import { useAuthToken } from "@/hooks/useAuthToken";
import { useJobApplications } from "@/hooks/queries/client/useJobApplications";
import { useAssignFreelancer } from "@/hooks/mutations/client/useAssignFreelancer";
import type { JobApplicationsProps } from "@/interfaces/client/jobs";

export default function JobApplications({ jobId }: JobApplicationsProps) {
  const token = useAuthToken();
  const {
    data: applications,
    isPending,
    isError,
    error,
    refetch,
  } = useJobApplications(jobId, token);
  const assignMutation = useAssignFreelancer(token);

  if (isPending) {
    return <p>Loading applicants...</p>;
  }

  if (isError) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-destructive">
          Failed to load applicants: {error.message}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-md border px-4 py-2 text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!applications?.length) {
    return <p>No applications received for this job yet.</p>;
  }

  const assignedApplication = applications.find(
    (application) =>
      application.assignment_status === "Assigned" ||
      application.assignment_status === "Accepted",
  );
  const assignment = assignMutation.data;
  const isAssigned = Boolean(assignedApplication || assignMutation.isSuccess);
  const assignedFreelancerId =
    assignedApplication?.freelancer_id ?? assignment?.freelancer_id;
  const assignmentStatus =
    assignedApplication?.assignment_status ?? assignment?.status;

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">
        Applicants ({applications.length})
      </h1>

      {isAssigned && (
        <p className="rounded-md border bg-muted/40 p-3 text-sm">
          Freelancer selected
          {assignmentStatus ? " · " + assignmentStatus : ""}
          {assignedFreelancerId ? " · " + assignedFreelancerId : ""}
        </p>
      )}

      {applications.map((application) => (
        <article
          key={application.id}
          className="flex items-center justify-between gap-4 rounded-lg border p-4"
        >
          <div>
            <h2 className="font-medium">{application.freelancer_username}</h2>
            <p className="text-sm text-muted-foreground">
              Applied on {new Date(application.created_at).toLocaleDateString()}
            </p>
            {application.assignment_status && (
              <p className="mt-1 text-sm font-medium">
                {application.assignment_status}
              </p>
            )}
          </div>

          {!isAssigned && (
            <button
              type="button"
              disabled={assignMutation.isPending}
              onClick={() =>
                assignMutation.mutate({ jobId, applicationId: application.id })
              }
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              {assignMutation.isPending &&
              assignMutation.variables?.applicationId === application.id
                ? "Assigning..."
                : "Assign"}
            </button>
          )}
        </article>
      ))}

      {assignMutation.isError && (
        <p className="text-sm text-destructive">
          {assignMutation.error.message}
        </p>
      )}
    </section>
  );
}
