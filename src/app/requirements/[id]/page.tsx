import { RequirementView } from "@/components/RequirementView";

interface PageProps {
  params: { id: string };
}

export default async function RequirementDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequirementView id={id} />;
}