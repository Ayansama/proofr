import { Shell } from "@/components/shell";
import { FounderProfile } from "@/components/founder-profile";
export const instant = false;

export default async function FounderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Shell active="/discover" title="Founder profile" subtitle="Review the company and the sources behind this record."><FounderProfile slug={slug} /></Shell>;
}
