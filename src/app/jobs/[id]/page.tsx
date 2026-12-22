import JobDetails from "@/components/jobs/job-details";
import type { PublicJobPageProps } from "@/interfaces/shared/jobs";

export default async function JobPage({ params }: PublicJobPageProps) {
  const { id } = await params;

  return <JobDetails id={id} />;
}
