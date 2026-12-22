"use client";

import { useAuthToken } from "@/hooks/useAuthToken";
import { useJobs } from "@/hooks/queries/shared/useJobs";
import { useFreelancerApplications } from "@/hooks/queries/freelancer/useFreelancerApplications";
import { useApplyToJob } from "@/hooks/mutations/freelancer/useApplyToJob";
import JobCard from "@/features/freelancer/jobs/browse-and-apply/job-card";

export default function JobsList() {
  const token = useAuthToken();

  const {
    data: jobs,
    isPending: isJobsPending,
    isError: isJobsError,
    error: jobsError,
    refetch: refetchJobs,
  } = useJobs();

  const {
    data: applications,
    isPending: isApplicationsPending,
    isError: isApplicationsError,
    refetch: refetchApplications,
  } = useFreelancerApplications(token);

  const applyMutation = useApplyToJob(token);

  const appliedJobIds = new Set(
    applications?.map((application) => application.job_id) ?? [],
  );

  const isLoading = isJobsPending || isApplicationsPending;

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading jobs...</p>;
  }

  if (isJobsError) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-destructive">
          {jobsError.message || "Unable to load jobs."}
        </p>

        <button
          onClick={() => refetchJobs()}
          className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
        >
          Try again
        </button>
      </div>
    );
  }

  const handleApply = (jobId: string) => {
    applyMutation.mutate(jobId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Find Jobs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Explore available opportunities and apply.
        </p>
      </div>

      {isApplicationsError && (
        <div className="rounded-lg border border-destructive/40 p-4">
          <p className="text-sm text-destructive">
            Could not check your existing applications. Applying is temporarily
            disabled to avoid duplicate submissions.
          </p>

          <button
            onClick={() => refetchApplications()}
            className="mt-2 text-sm font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      {!jobs?.length ? (
        <div className="rounded-xl border bg-background p-8 text-center">
          <h2 className="font-semibold">No jobs available</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Check back later for new opportunities.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              hasApplied={appliedJobIds.has(job.id)}
              canApply={!isApplicationsPending && !isApplicationsError}
              isApplying={
                applyMutation.isPending && applyMutation.variables === job.id
              }
              applyError={
                applyMutation.isError && applyMutation.variables === job.id
                  ? applyMutation.error.message
                  : null
              }
              onApply={() => handleApply(job.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
