import { Shell } from "@/components/shell";
import { Directory } from "@/components/directory";
export const instant = false;
export default async function Discover({ searchParams }: { searchParams: Promise<{ q?: string; sector?: string; city?: string }> }) {
  const filters = await searchParams;
  return <Shell active="/discover" title="Discover founders" subtitle="Explore Indian technology companies and the people who started them."><Directory initialFilters={{ q: filters.q ?? "", sector: filters.sector ?? "", city: filters.city ?? "" }} /></Shell>;
}
