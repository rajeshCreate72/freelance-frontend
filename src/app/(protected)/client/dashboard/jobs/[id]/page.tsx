import ClientJobDetails from "@/components/clients/dashboard/client-job-details";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ClientJobPage({ params }: PageProps) {
  const { id } = await params;
  return <ClientJobDetails jobId={id} />;
}
