import JobApplications from "@/components/clients/dashboard/job-applications";

interface JobApplicationsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function JobApplicationsPage({
  params,
}: JobApplicationsPageProps) {
  const { id } = await params;

  return <JobApplications jobId={id} />;
}
