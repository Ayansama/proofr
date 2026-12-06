import Link from "next/link";
import { Shell } from "@/components/shell";
export default function Outreach() {
  return (
    <Shell
      active="/outreach"
      title="Outreach"
      subtitle="Keep every introduction and next step in view."
    >
      <div className="empty-panel">
        <h2>Nothing to track yet</h2>
        <p>
          Reviewed drafts and test sends will appear here, alongside notes and
          follow-up status.
        </p>
        <Link className="text-link" href="/drafts">
          View drafts ↗
        </Link>
      </div>
    </Shell>
  );
}
