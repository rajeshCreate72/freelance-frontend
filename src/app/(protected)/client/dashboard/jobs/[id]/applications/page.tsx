import JobApplications from "@/features/client/jobs/select-freelancer/job-applications";
import type { JobApplicationsPageProps } from "@/interfaces/client/jobs";

export default async function JobApplicationsPage({
  params,
}: JobApplicationsPageProps) {
  const { id } = await params;

  return <JobApplications jobId={id} />;
}
