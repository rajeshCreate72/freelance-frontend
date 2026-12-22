export interface JobDetailsProps {
  id: string;
}

export interface PublicJobPageProps {
  params: Promise<{ id: string }>;
}
