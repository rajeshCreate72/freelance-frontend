import JobDetails from "@/components/jobs/job-details";

interface JobPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function JobPage({ params }: JobPageProps) {
  const { id } = await params;

  return <JobDetails id={id} />;
}
