"use client";

import { useAuthToken } from "@/hooks/useAuthToken";
import { useJobApplications } from "@/hooks/queries/useJobApplications";
import { useAssignFreelancer } from "@/hooks/mutations/useAssignFreelancer";

interface JobApplicationsProps {
  jobId: string;
}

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
      <div>
        <p>Failed to load applicants: {error.message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  if (!applications?.length) {
    return <p>No applications received for this job yet.</p>;
  }

  function handleAssign(freelancerId: string) {
    assignMutation.mutate({
      jobId,
      freelancerId,
    });
  }

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">
        Applicants ({applications.length})
      </h1>

      {applications.map((application) => (
        <article
          key={application.id}
          className="flex items-center justify-between rounded-lg border p-4"
        >
          <div>
            <h2 className="font-medium">{application.freelancer_username}</h2>

            <p className="text-sm text-muted-foreground">
              Applied on {new Date(application.created_at).toLocaleDateString()}
            </p>
          </div>

          <button
            type="button"
            disabled={assignMutation.isPending}
            onClick={() => handleAssign(application.freelancer_id)}
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
          >
            {assignMutation.isPending ? "Assigning..." : "Assign"}
          </button>
        </article>
      ))}

      {assignMutation.isError && (
        <p className="text-sm text-destructive">
          {assignMutation.error.message}
        </p>
      )}

      {assignMutation.isSuccess && (
        <p className="text-sm text-green-600">
          Freelancer assigned successfully.
        </p>
      )}
    </section>
  );
}
