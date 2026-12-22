import ClientJobDetails from "@/features/client/jobs/details/client-job-details";
import type { ClientJobPageProps } from "@/interfaces/client/jobs";

export default async function ClientJobPage({ params }: ClientJobPageProps) {
  const { id } = await params;
  return <ClientJobDetails jobId={id} />;
}
